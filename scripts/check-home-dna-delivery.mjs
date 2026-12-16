// Run in its own Node 24 process. Use the real reservation and report handlers
// with an in-memory store and a local replacement for every outgoing request.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { buildBookingSchedule } from "../src/lib/bookingSlots.ts";

const messages = [];
let failure;
let submission;
let inserts = 0;
globalThis.fetch = async (url, { headers, body, signal }) => {
  assert.equal(url, "https://api.resend.com/emails");
  assert.ok(signal);
  const key = headers["Idempotency-Key"];
  messages.push({ key, payload: JSON.parse(body) });
  if (key.endsWith("-" + failure)) throw new Error("Simulated delivery error");
  return Response.json({ id: crypto.randomUUID() });
};

globalThis.testDatabase = {
  from(table) {
    const booking = table === "consultation_bookings";
    return {
      insert(row) {
        this.row = row;
        return this;
      },
      update(patch) {
        this.patch = patch;
        return this;
      },
      select() {
        return this;
      },
      eq() {
        if (!this.patch) return this;
        if (booking && failure === "status") throw new Error("Simulated status update failure");
        if (!booking) Object.assign(submission, this.patch);
        return {};
      },
      gte() {
        return { count: 0 };
      },
      maybeSingle() {
        return { data: submission && { ...submission } };
      },
      single() {
        if (booking) {
          if (failure === "taken") return { error: { code: "23505" } };
          return { data: { ...this.row, id: "reservation" } };
        }
        inserts++;
        submission = { ...this.row, attempt_count: 0 };
        return { data: { ...submission } };
      },
    };
  },
};
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "@/integrations/supabase/client.server") {
      return {
        url: "data:text/javascript,export const supabaseAdmin=globalThis.testDatabase",
        shortCircuit: true,
      };
    }
    if (["./bookingSlots", "./bookingEmail.server"].includes(specifier)) {
      return next(specifier + ".ts", context);
    }
    return next(specifier, context);
  },
});
process.env.HOME_DNA_RATE_LIMIT_SALT = "local";
process.env.RESEND_API_KEY = "test";
const { reserveConsultation } = await import("../src/lib/booking.server.ts");
const { processHomeDnaSubmission } = await import("../src/lib/homeDnaSubmission.server.ts");
const contact = {
  name: "Test",
  email: "test@example.com",
  phone: "",
  consent: true,
  projectType: "Home DNA",
  message: "",
};
const reservation = {
  slotStart: buildBookingSchedule().slots[0].start,
  consultationType: "online",
  source: "home-dna",
  locale: "sl",
  contact,
};
failure = "taken";
await assert.rejects(reserveConsultation(reservation), /BOOKING_SLOT_TAKEN/);
assert.equal(messages.length, 0);

for (failure of ["customer", "status"]) {
  messages.length = 0;
  const booking = await reserveConsultation(reservation);
  assert.equal(booking.bookingId, "reservation");
  assert.equal(booking.customerEmailStatus, failure === "customer" ? "failed" : "sent");
  assert.equal(messages.length, 2);
}

for (const recipient of ["customer", "internal"]) {
  messages.length = 0;
  inserts = 0;
  submission = null;
  failure = recipient;
  const input = {
    contact,
    locale: "sl",
    submissionId: crypto.randomUUID(),
    summary: "Test",
    answers: {},
    report: {},
    pdfFilename: "report.pdf",
    pdfBase64: Buffer.from("%PDF-test").toString("base64"),
  };
  const send = () => processHomeDnaSubmission(input, "127.0.0.1");
  const partial = await send();
  assert.equal(partial.delivered, false);
  assert.equal(messages.length, 2);
  delete process.env.RESEND_API_KEY;
  assert.deepEqual(await send(), partial);
  assert.equal(submission.send_status, "partial");
  process.env.RESEND_API_KEY = "test";
  failure = null;
  assert.equal((await send()).delivered, true);
  assert.equal((await send()).delivered, true);
  assert.equal(inserts, 1);
  assert.equal(messages.length, 3);
  assert.equal(messages[2].key, "home-dna-" + input.submissionId + "-" + recipient);
  assert.equal(messages[2].payload.attachments[0].content, input.pdfBase64);
}
console.log("Home DNA delivery retries and booking checks passed.");

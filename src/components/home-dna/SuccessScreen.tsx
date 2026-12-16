import { useEffect, useRef, useState } from "react";
import { ArrowUp, CalendarDays, ChevronDown, Download, Loader2, RotateCcw } from "lucide-react";
import { BookingCalendar } from "@/components/booking/BookingCalendar";
import { HomeDnaReport } from "./HomeDnaReport";
import { describeEstimate } from "./reportSummary";
import { useReportDelivery } from "./useReportDelivery";
import type { HomeDnaState } from "./homeDnaTypes";
import type { Locale } from "@/lib/i18n";

const copy = {
  sl: {
    title: "Okvirna ocena stroškov",
    level: "Raven izvedbe",
    download: "Prenesi poročilo (PDF)",
    book: "Izberite termin posveta",
    booked: "Prikaži rezervirani termin",
    report: "Pripravljamo osebna priporočila za vaš dom …",
    pdf: "Pripravljamo PDF s priporočili in oceno …",
    sending: (email: string) => `Poročilo pošiljamo na ${email}.`,
    sent: (email: string) =>
      `Poročilo smo poslali na ${email}. Če ga ne najdete, preverite tudi vsiljeno pošto.`,
    reportError:
      "Poročila ni bilo mogoče pripraviti. Ponovite varnostno preverjanje. Vaši odgovori so shranjeni v tem oknu.",
    pdfError: "PDF-ja ni bilo mogoče pripraviti. Poročilo lahko preberete spodaj.",
    emailError: "Pošiljanja po e-pošti ni bilo mogoče potrditi. PDF lahko prenesete tukaj.",
    studioError: (email: string) =>
      `Poročilo smo poslali na ${email}. Obvestila studiu ni bilo mogoče poslati.`,
    retryPdf: "Znova pripravi PDF",
    retryEmail: "Znova pošlji poročilo",
    retryStudio: "Znova obvesti studio",
    verify: "Ponovi preverjanje",
  },
  hr: {
    title: "Okvirna procjena troškova",
    level: "Razina izvedbe",
    download: "Preuzmi izvještaj (PDF)",
    book: "Odaberite termin konzultacija",
    booked: "Prikaži rezervirani termin",
    report: "Pripremamo osobne preporuke za vaš dom …",
    pdf: "Pripremamo PDF s preporukama i procjenom …",
    sending: (email: string) => `Šaljemo izvještaj na ${email} …`,
    sent: (email: string) =>
      `Poslali smo izvještaj na ${email}. Ako ga ne pronađete, provjerite i neželjenu poštu.`,
    reportError:
      "Izvještaj nije moguće pripremiti. Ponovite sigurnosnu provjeru. Vaši odgovori ostaju u ovom prozoru.",
    pdfError: "PDF nije moguće pripremiti. Izvještaj možete pročitati u nastavku.",
    emailError: "Ne možemo potvrditi slanje e-maila. PDF možete preuzeti ovdje.",
    studioError: (email: string) =>
      `Poslali smo izvještaj na ${email}. Nije moguće poslati obavijest studiju.`,
    retryPdf: "Ponovno pripremi PDF",
    retryEmail: "Ponovno pošalji izvještaj",
    retryStudio: "Ponovno obavijesti studio",
    verify: "Ponovi provjeru",
  },
  en: {
    title: "Estimated project cost",
    level: "Execution level",
    download: "Download PDF report",
    book: "Choose a consultation time",
    booked: "View your booking",
    report: "Preparing recommendations for your home …",
    pdf: "Preparing your PDF with recommendations and costs …",
    sending: (email: string) => `Sending your report to ${email} …`,
    sent: (email: string) =>
      `We sent your report to ${email}. If you can’t find it, check your spam folder.`,
    reportError:
      "We couldn’t prepare the report. Repeat the security check. Your answers are still available in this window.",
    pdfError: "We couldn’t create the PDF. You can read your report below.",
    emailError: "We couldn’t confirm the email was sent. You can download your PDF here.",
    studioError: (email: string) =>
      `We sent your report to ${email}, but the studio notification failed.`,
    retryPdf: "Retry PDF creation",
    retryEmail: "Resend report",
    retryStudio: "Notify studio again",
    verify: "Repeat security check",
  },
};

export function SuccessScreen({
  state,
  locale,
  onBack,
}: {
  state: HomeDnaState;
  locale: Locale;
  onBack: () => void;
}) {
  const t = copy[locale];
  const estimate = describeEstimate(state, locale);
  const { phase, report, downloadUrl, pdfFilename, onDownload, retry } = useReportDelivery(
    state,
    locale,
  );
  const { name, email, phone } = state.contact;
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [booked, setBooked] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const calendar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  const focusCalendar = () => {
    calendar.current?.focus({ preventScroll: true });
    calendar.current?.scrollIntoView({ block: "start" });
  };
  useEffect(() => {
    if (calendarOpen) focusCalendar();
  }, [calendarOpen]);
  const openCalendar = () => {
    if (calendarOpen) focusCalendar();
    else setCalendarOpen(true);
  };

  const message = {
    report: t.report,
    pdf: t.pdf,
    sending: t.sending(email),
    sent: t.sent(email),
    "report-error": t.reportError,
    "pdf-error": t.pdfError,
    "email-error": t.emailError,
    "studio-error": t.studioError(email),
  }[phase];
  const retryLabel =
    phase === "report-error"
      ? t.verify
      : phase === "pdf-error"
        ? t.retryPdf
        : phase === "email-error"
          ? t.retryEmail
          : phase === "studio-error"
            ? t.retryStudio
            : null;
  const busy = phase === "report" || phase === "pdf" || phase === "sending";
  const bookLabel = booked ? t.booked : t.book;

  return (
    <>
      <div className="grid gap-7 lg:grid-cols-[1.4fr_1fr] lg:items-start lg:gap-16">
        <div className="min-w-0">
          <p className="eyebrow">Home DNA™</p>
          <h1
            ref={heading}
            tabIndex={-1}
            className="mt-4 font-display text-xl tracking-tight outline-none md:text-2xl"
          >
            {t.title}
          </h1>
          <p className="mt-2 text-balance font-display text-[clamp(1.65rem,8.5vw,3.8rem)] font-medium leading-tight tracking-[-0.045em] text-forest lg:text-[clamp(2rem,4.2vw,3.8rem)]">
            {estimate.display}
          </p>
          <p className="mt-4 text-sm">
            {t.level} · <strong className="font-medium">{estimate.executionLevel}</strong>
          </p>
          <p className="mt-3 max-w-[57ch] text-sm leading-relaxed text-muted-foreground md:text-base">
            {estimate.note}
          </p>
          {estimate.rooms.length > 0 && (
            <details className="group mt-5 max-w-xl border-y border-border">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
                {estimate.breakdown}
                <ChevronDown size={16} aria-hidden className="group-open:rotate-180" />
              </summary>
              <dl className="divide-y divide-border text-sm">
                {estimate.rooms.map(({ room, label, price }) => (
                  <div key={room} className="flex justify-between gap-4 py-3">
                    <dt>{label}</dt>
                    <dd className="whitespace-nowrap tabular-nums">{price}</dd>
                  </div>
                ))}
              </dl>
              <p className="mb-5 mt-2 text-xs leading-relaxed text-muted-foreground">
                {estimate.basis}
              </p>
            </details>
          )}
        </div>
        <div className="min-w-0 bg-sand p-4 sm:p-8 lg:p-10">
          {downloadUrl && (
            <a
              href={downloadUrl}
              download={pdfFilename}
              onClick={onDownload}
              className="flex min-h-13 items-center justify-center gap-3 rounded-full bg-primary px-4 py-3.5 text-center text-sm text-primary-foreground hover:bg-forest"
            >
              <Download size={17} aria-hidden className="shrink-0" />
              {t.download}
            </a>
          )}
          {report && (
            <button
              type="button"
              onClick={openCalendar}
              aria-expanded={calendarOpen}
              aria-controls={calendarOpen ? "result-calendar" : undefined}
              className={`flex min-h-13 w-full items-center justify-center gap-3 rounded-full border border-forest px-4 py-3.5 text-sm text-forest hover:bg-background ${downloadUrl ? "mt-3" : ""}`}
            >
              <CalendarDays size={17} className="shrink-0" aria-hidden />
              {bookLabel}
            </button>
          )}
          <div role="status" aria-atomic="true" className={report ? "mt-5" : ""}>
            <p className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
              {busy && (
                <Loader2
                  aria-hidden
                  size={16}
                  className="mt-1 shrink-0 animate-spin motion-reduce:animate-none"
                />
              )}
              {message}
            </p>
          </div>
          {retryLabel && (
            <button
              type="button"
              onClick={phase === "report-error" ? onBack : retry}
              className="mt-2 inline-flex min-h-11 items-center gap-2 text-left text-sm underline underline-offset-4"
            >
              <RotateCcw aria-hidden size={15} />
              {retryLabel}
            </button>
          )}
        </div>
      </div>
      {calendarOpen && (
        <div
          ref={calendar}
          id="result-calendar"
          tabIndex={-1}
          className="mt-10 scroll-mt-24 focus:outline-none"
        >
          <BookingCalendar
            locale={locale}
            source="home-dna"
            onBooked={() => setBooked(true)}
            contact={{ name, email, phone, projectType: "Home DNA™ Discovery" }}
          />
        </div>
      )}
      {report && (
        <>
          <HomeDnaReport state={state} report={report} locale={locale} />
          <button
            type="button"
            onClick={openCalendar}
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-primary px-6 py-3 text-sm text-primary-foreground"
          >
            {bookLabel}
            <ArrowUp aria-hidden size={16} />
          </button>
        </>
      )}
    </>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  MapPin,
  Monitor,
  RefreshCw,
} from "lucide-react";
import {
  getConsultationSchedule,
  reserveConsultationSlot,
  type BookingSource,
  type ConsultationSchedule,
  type ConsultationType,
} from "@/lib/booking.functions";
import { addCalendarDays, BOOKING_TIME_ZONE } from "@/lib/bookingSlots";
import type { Locale } from "@/lib/i18n";
import { useAnalytics } from "@/lib/useAnalytics";

export interface BookingContact {
  name: string;
  email: string;
  phone?: string;
  projectType?: string;
  message?: string;
}

interface BookingCalendarProps {
  contact: BookingContact;
  source: BookingSource;
  locale?: Locale;
  initialConsultationType?: ConsultationType;
  heading?: string;
  description?: string;
  className?: string;
  onBooked?: () => void;
}

interface Confirmation {
  slotStart: string;
  consultationType: ConsultationType;
  customerEmailStatus: "pending" | "sent" | "failed";
  internalEmailStatus: "pending" | "sent" | "failed";
}

const localeCodes = {
  sl: "sl-SI",
  hr: "hr-HR",
  en: "en-GB",
} as const;

const copy = {
  sl: {
    heading: "Izberite termin za uvodni posvet",
    description: "Posvet traja eno uro. Izberite način srečanja in prost termin.",
    zone: "Ure so prikazane po lokalnem času v Ljubljani.",
    conflict: "Ta termin ni več na voljo. Izberite drugega s posodobljenega seznama.",
    empty: "Trenutno ni prostih terminov. Za dogovor nam pišite na",
    emptyWeek: "Ta teden ni prostih terminov. Preverite druge tedne.",
    loadError: "Prostih terminov trenutno ni bilo mogoče naložiti.",
    reserveError:
      "Rezervacije ni bilo mogoče preveriti. Pred novo rezervacijo preverite e-pošto ali pišite studiu.",
    reserved: "Termin je rezerviran",
    seeYou: "Se vidimo na uvodnem posvetu.",
    online: "Spletni posvet",
    homeVisit: "Obisk na domu",
    onlineNote: "Spletni posvet — povezavo in podrobnosti vam posredujemo naknadno.",
    homeVisitNote: "Obisk na domu — naslov in podrobnosti uskladimo naknadno.",
    sentBoth: (email: string) =>
      `Potrditev smo poslali na ${email}, o rezervaciji pa je obveščen tudi studio.`,
    sentCustomer: (email: string) =>
      `Potrditev smo poslali na ${email}. Obvestila studiu ni bilo mogoče dostaviti, zato vas bomo kontaktirali tudi neposredno. Vaš termin ostaja potrjen.`,
    sentNone:
      "Termin je rezerviran. Potrditve po e-pošti ni bilo mogoče poslati. Shranite si datum in uro.",
    booking: "Rezervacija",
    meetingType: "Način srečanja",
    loading: "Nalagamo proste termine ...",
    previousWeek: "Prejšnji teden",
    nextWeek: "Naslednji teden",
    noSlots: "Ni več prostih terminov.",
    chooseSlot: "Izberite enega od prostih terminov.",
    confirming: "Potrjujemo ...",
    confirm: "Potrdi termin",
    retry: "Poskusi znova",
  },
  hr: {
    heading: "Odaberite termin za uvodne konzultacije",
    description: "Konzultacije traju jedan sat. Odaberite način sastanka i slobodan termin.",
    zone: "Sva vremena prikazana su po lokalnom vremenu u Ljubljani.",
    conflict: "Termin više nije dostupan. Odaberite drugi s ažuriranog popisa.",
    empty: "Trenutačno nema slobodnih termina. Javite nam se na",
    emptyWeek: "Ovaj tjedan nema slobodnih termina. Provjerite druge tjedne.",
    loadError: "Slobodne termine trenutačno nije moguće učitati.",
    reserveError:
      "Nije moguće provjeriti rezervaciju. Prije nove rezervacije provjerite e-mail ili se obratite studiju.",
    reserved: "Termin je rezerviran",
    seeYou: "Vidimo se na uvodnim konzultacijama.",
    online: "Online konzultacije",
    homeVisit: "Posjet domu",
    onlineNote: "Online konzultacije — poveznicu i detalje poslat ćemo naknadno.",
    homeVisitNote: "Posjet domu — adresu i detalje uskladit ćemo naknadno.",
    sentBoth: (email: string) =>
      `Potvrdu smo poslali na ${email}, a studio je također obaviješten o rezervaciji.`,
    sentCustomer: (email: string) =>
      `Potvrdu smo poslali na ${email}. Obavijest studiju nije bilo moguće dostaviti pa ćemo vas kontaktirati i izravno. Vaš termin ostaje potvrđen.`,
    sentNone:
      "Termin je rezerviran. Potvrdu nije moguće poslati e-mailom. Zabilježite datum i vrijeme.",
    booking: "Rezervacija",
    meetingType: "Način sastanka",
    loading: "Učitavamo slobodne termine ...",
    previousWeek: "Prethodni tjedan",
    nextWeek: "Sljedeći tjedan",
    noSlots: "Nema više slobodnih termina.",
    chooseSlot: "Odaberite jedan od slobodnih termina.",
    confirming: "Potvrđujemo ...",
    confirm: "Potvrdi termin",
    retry: "Pokušaj ponovno",
  },
  en: {
    heading: "Choose a time for your introductory consultation",
    description: "Choose how to meet and select an available one-hour appointment.",
    zone: "All times are local to Ljubljana.",
    conflict: "This time is no longer available. Choose another from the updated list.",
    empty: "There are no available appointments. Please email us at",
    emptyWeek: "No appointments this week. Check another week.",
    loadError: "Available appointments could not be loaded right now.",
    reserveError:
      "We couldn’t verify the booking. Check your email or contact the studio before booking again.",
    reserved: "Appointment reserved",
    seeYou: "We look forward to your introductory consultation.",
    online: "Online consultation",
    homeVisit: "Home visit",
    onlineNote: "Online consultation — we will send the link and details afterwards.",
    homeVisitNote: "Home visit — we will confirm the address and details afterwards.",
    sentBoth: (email: string) =>
      `We sent the confirmation to ${email}, and the studio has also been notified of your booking.`,
    sentCustomer: (email: string) =>
      `We sent the confirmation to ${email}. The studio notification could not be delivered, so we will also contact you directly. Your appointment remains confirmed.`,
    sentNone:
      "Your appointment is reserved. We couldn’t send the confirmation email. Please save the date and time.",
    booking: "Booking",
    meetingType: "Meeting type",
    loading: "Loading available appointments ...",
    previousWeek: "Previous week",
    nextWeek: "Next week",
    noSlots: "No more appointments available.",
    chooseSlot: "Choose one of the available appointments.",
    confirming: "Confirming ...",
    confirm: "Confirm appointment",
    retry: "Try again",
  },
} as const;

function calendarDate(dateKey: string): Date {
  return new Date(`${dateKey}T12:00:00.000Z`);
}

function formatWeekRange(weekStart: string, locale: Locale): string {
  const weekEnd = addCalendarDays(weekStart, 4);
  const start = new Intl.DateTimeFormat(localeCodes[locale], {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(calendarDate(weekStart));
  const end = new Intl.DateTimeFormat(localeCodes[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(calendarDate(weekEnd));
  return `${start}–${end}`;
}

export function BookingCalendar({
  contact,
  source,
  locale = "sl",
  initialConsultationType = "online",
  heading,
  description,
  onBooked,
  className = "",
}: BookingCalendarProps) {
  const t = copy[locale];
  const track = useAnalytics(locale, source);
  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(localeCodes[locale], {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
    [locale],
  );
  const timeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(localeCodes[locale], {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: BOOKING_TIME_ZONE,
      }),
    [locale],
  );
  const confirmationFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(localeCodes[locale], {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: BOOKING_TIME_ZONE,
      }),
    [locale],
  );

  const getSchedule = useServerFn(getConsultationSchedule);
  const reserveSlot = useServerFn(reserveConsultationSlot);
  const [schedule, setSchedule] = useState<ConsultationSchedule | null>(null);
  const [weekIndex, setWeekIndex] = useState(0);
  const [selectedStart, setSelectedStart] = useState<string | null>(null);
  const [consultationType, setConsultationType] =
    useState<ConsultationType>(initialConsultationType);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const started = useRef(false);
  const reserving = useRef(false);
  const notice = useRef<HTMLDivElement>(null);
  const selectedSlot = useRef<HTMLButtonElement>(null);
  const actions = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const button = selectedSlot.current;
    const bar = actions.current;
    if (!button || !bar) return;
    if (button.getBoundingClientRect().bottom + 8 > bar.getBoundingClientRect().top) {
      button.scrollIntoView({ block: "center" });
    }
  }, [selectedStart]);

  useEffect(() => {
    if (confirmation || error) {
      notice.current?.focus({ preventScroll: true });
      notice.current?.scrollIntoView({ block: "nearest" });
    }
  }, [confirmation, error]);

  const changeWeek = (index: number) => {
    setWeekIndex(index);
    setSelectedStart(null);
    setError(null);
  };

  const loadSchedule = useCallback(async (): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const result = await getSchedule({ data: {}, signal: AbortSignal.timeout(20_000) });
      setSchedule(result);
      setWeekIndex((current) => {
        const available = new Set(result.slots.map((slot) => slot.weekStart));
        const first = result.weekStarts.findIndex((week) => available.has(week));
        return available.has(result.weekStarts[current] ?? "") ? current : Math.max(0, first);
      });
      return true;
    } catch (loadError) {
      setSchedule(null);
      setSelectedStart(null);
      setError(t.loadError);
      track("booking_error", {
        details: {
          stage: "schedule",
          result: "failed",
          errorCode: analyticsErrorCode(loadError),
        },
      });
      return false;
    } finally {
      setLoading(false);
    }
  }, [getSchedule, t.loadError, track]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    track("booking_view", {
      screenKey: source === "home-dna" ? "result-consultation" : "contact-consultation",
    });
    void loadSchedule();
  }, [loadSchedule, source, track]);

  const activeWeek = schedule?.weekStarts[weekIndex];
  const activeDays = useMemo(
    () =>
      activeWeek ? Array.from({ length: 5 }, (_, index) => addCalendarDays(activeWeek, index)) : [],
    [activeWeek],
  );

  const slotsByDay = useMemo(() => {
    const result = new Map<string, ConsultationSchedule["slots"]>();
    for (const day of activeDays) result.set(day, []);

    for (const slot of schedule?.slots ?? []) {
      if (slot.weekStart !== activeWeek) continue;
      result.get(slot.localDate)?.push(slot);
    }

    return result;
  }, [activeDays, activeWeek, schedule]);

  const weekHasSlots = schedule?.slots.some((slot) => slot.weekStart === activeWeek);

  const handleReserve = async () => {
    if (!selectedStart || reserving.current) return;
    reserving.current = true;
    setSubmitting(true);
    setError(null);
    track("booking_submit", { details: { stage: "booking", consultationType } });

    try {
      const result = await reserveSlot({
        signal: AbortSignal.timeout(60_000),
        data: {
          slotStart: selectedStart,
          consultationType,
          source,
          locale,
          contact: {
            name: contact.name,
            email: contact.email,
            phone: contact.phone ?? "",
            projectType: contact.projectType ?? "",
            message: contact.message ?? "",
          },
        },
      });
      setConfirmation({
        slotStart: result.slotStart,
        consultationType: result.consultationType as ConsultationType,
        customerEmailStatus: result.customerEmailStatus,
        internalEmailStatus: result.internalEmailStatus,
      });
      track("consultation_booked", {
        bookingId: result.bookingId,
        details: { stage: "booking", result: "success", consultationType },
      });
    } catch (reservationError) {
      const conflict =
        reservationError instanceof Error &&
        /BOOKING_(SLOT_TAKEN|INVALID_SLOT)/.test(reservationError.message);
      track("booking_error", {
        details: {
          stage: "booking",
          result: "failed",
          consultationType,
          errorCode: analyticsErrorCode(reservationError),
        },
      });
      setSelectedStart(null);
      const refreshed = await loadSchedule();
      if (refreshed) setError(conflict ? t.conflict : t.reserveError);
      reserving.current = false;
      return;
    } finally {
      setSubmitting(false);
    }
    onBooked?.();
  };

  if (confirmation) {
    return (
      <section
        ref={notice}
        tabIndex={-1}
        className={`scroll-mt-24 border border-border bg-sand p-6 outline-none [overflow-wrap:anywhere] sm:p-10 ${className}`}
        aria-live="polite"
      >
        <div className="flex size-11 items-center justify-center rounded-full bg-forest text-white">
          <Check size={20} />
        </div>
        <p className="eyebrow mt-8">{t.reserved}</p>
        <h3 className="mt-3 max-w-[24ch] font-display text-3xl">{t.seeYou}</h3>
        <p className="mt-5 text-base">
          {confirmationFormatter.format(new Date(confirmation.slotStart))}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {t.zone} {confirmation.consultationType === "online" ? t.onlineNote : t.homeVisitNote}
        </p>
        <p className="mt-6 max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
          {confirmation.customerEmailStatus === "sent" &&
          confirmation.internalEmailStatus === "sent"
            ? t.sentBoth(contact.email)
            : confirmation.customerEmailStatus === "sent"
              ? t.sentCustomer(contact.email)
              : t.sentNone}
        </p>
      </section>
    );
  }

  return (
    <section
      className={`border border-border bg-sand p-5 sm:p-8 lg:p-10 ${className}`}
      aria-labelledby="booking-title"
    >
      <div className="max-w-2xl">
        <p className="eyebrow">{t.booking}</p>
        <h3 id="booking-title" className="mt-3 font-display text-2xl sm:text-4xl">
          {heading ?? t.heading}
        </h3>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description ?? t.description} {t.zone}
        </p>
      </div>

      <div
        className="mt-6 grid gap-2 sm:max-w-xl sm:grid-cols-2"
        role="group"
        aria-label={t.meetingType}
      >
        <TypeButton
          disabled={submitting}
          active={consultationType === "online"}
          icon={<Monitor size={18} />}
          label={t.online}
          onClick={() => setConsultationType("online")}
        />
        <TypeButton
          disabled={submitting}
          active={consultationType === "home-visit"}
          icon={<MapPin size={18} />}
          label={t.homeVisit}
          onClick={() => setConsultationType("home-visit")}
        />
      </div>

      {error && (
        <div
          ref={notice}
          tabIndex={-1}
          className="mt-6 flex scroll-mt-24 flex-col items-start gap-3 outline-none"
          role="alert"
        >
          <p className="text-sm text-destructive">{error}</p>
          {!schedule && (
            <button
              type="button"
              onClick={() => void loadSchedule()}
              className="inline-flex min-h-11 items-center gap-2 text-sm underline"
            >
              <RefreshCw size={14} /> {t.retry}
            </button>
          )}
        </div>
      )}
      {loading ? (
        <div className="mt-6 flex min-h-36 items-center justify-center gap-3 text-sm text-muted-foreground">
          <Loader2 size={18} className="animate-spin" />
          {t.loading}
        </div>
      ) : schedule && (!activeWeek || schedule.slots.length === 0) ? (
        <p role="status" className="mt-6 text-sm">
          {t.empty}{" "}
          <a className="break-all underline" href="mailto:info@nuvelistudio.com">
            info@nuvelistudio.com
          </a>
          .
        </p>
      ) : schedule && activeWeek ? (
        <>
          <div className="mt-6 flex items-center justify-between gap-2 border-y border-border py-3">
            <button
              type="button"
              onClick={() => changeWeek(weekIndex - 1)}
              disabled={submitting || weekIndex === 0}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-background disabled:cursor-not-allowed disabled:opacity-35"
              aria-label={t.previousWeek}
            >
              <ChevronLeft size={18} />
            </button>
            <p aria-live="polite" className="text-center font-display text-sm sm:text-lg">
              {formatWeekRange(activeWeek, locale)}
            </p>
            <button
              type="button"
              onClick={() => changeWeek(weekIndex + 1)}
              disabled={submitting || weekIndex >= schedule.weekStarts.length - 1}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-background disabled:cursor-not-allowed disabled:opacity-35"
              aria-label={t.nextWeek}
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {!weekHasSlots ? (
            <p role="status" className="mt-5 text-sm">
              {t.emptyWeek}
            </p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {activeDays.map((day) => {
                const slots = slotsByDay.get(day) ?? [];
                return (
                  <div
                    key={day}
                    className={`border border-border bg-background p-3 ${slots.length ? "" : "hidden lg:block"}`}
                  >
                    <p className="text-sm font-medium first-letter:uppercase lg:border-b lg:border-border lg:pb-3">
                      {dateFormatter.format(calendarDate(day))}
                    </p>
                    <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-2 lg:grid-cols-1">
                      {slots.length > 0 ? (
                        slots.map((slot) => {
                          const selected = selectedStart === slot.start;
                          return (
                            <button
                              key={slot.start}
                              type="button"
                              ref={selected ? selectedSlot : null}
                              aria-pressed={selected}
                              aria-label={confirmationFormatter.format(new Date(slot.start))}
                              disabled={submitting}
                              onClick={() => {
                                setSelectedStart(slot.start);
                                setError(null);
                                track("booking_slot_selected", {
                                  details: { stage: "booking", consultationType },
                                });
                              }}
                              className={`inline-flex min-h-11 scroll-mt-24 scroll-mb-40 items-center justify-center gap-1.5 rounded-full border px-2 py-2 text-sm transition-colors ${
                                selected
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-background hover:border-forest"
                              }`}
                            >
                              <Clock size={14} className="hidden sm:block" />
                              {timeFormatter.format(new Date(slot.start))}
                            </button>
                          );
                        })
                      ) : (
                        <p className="col-span-2 py-3 text-xs text-muted-foreground sm:col-span-1">
                          {t.noSlots}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {weekHasSlots && (
            <div
              ref={actions}
              className={`mt-5 flex flex-col items-start gap-3 border-t border-border bg-sand py-4 sm:flex-row sm:items-center sm:justify-between ${selectedStart ? "sticky bottom-0 z-10" : ""}`}
            >
              <p aria-live="polite" className="text-sm text-muted-foreground">
                {selectedStart
                  ? (consultationType === "online" ? t.online : t.homeVisit) +
                    " · " +
                    confirmationFormatter.format(new Date(selectedStart))
                  : t.chooseSlot}
              </p>
              <button
                type="button"
                disabled={!selectedStart || submitting}
                onClick={handleReserve}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-sm text-primary-foreground disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> {t.confirming}
                  </>
                ) : (
                  t.confirm
                )}
              </button>
            </div>
          )}
        </>
      ) : null}
    </section>
  );
}

function analyticsErrorCode(error: unknown): string {
  const message = error instanceof Error ? error.message.toUpperCase() : "UNKNOWN_ERROR";
  return message.match(/[A-Z][A-Z0-9_]{2,79}/)?.[0] ?? "UNKNOWN_ERROR";
}

function TypeButton({
  disabled,
  active,
  icon,
  label,
  onClick,
}: {
  disabled: boolean;
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-12 items-center gap-3 border px-4 py-3 text-left text-sm transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background hover:border-forest"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

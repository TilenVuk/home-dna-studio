import { z } from "zod";
import { useState } from "react";
import { DiscoveryNavigation } from "./DiscoveryNavigation";
import { ScreenShell } from "./ScreenShell";
import { TurnstileWidget } from "./TurnstileWidget";
import type { ContactState } from "./homeDnaTypes";
import type { Locale } from "@/lib/i18n";

const emailSchema = z.string().email().max(255);
const fieldClass =
  "mt-1 w-full scroll-mt-24 border-b border-border bg-transparent py-3 aria-invalid:border-destructive text-base outline-none placeholder:text-muted-foreground/50 focus:border-foreground";
const turnstileSiteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"] ?? "";

const copy = {
  sl: {
    eyebrow: "Zadnji korak",
    headline: "Kam vam pošljemo PDF z oceno?",
    support:
      "Po oddaji boste tukaj videli okvirno oceno stroškov. Poročilo s priporočili boste lahko prenesli in izbrali termin posveta.",
    retry: "Ponovi preverjanje",
    name: "Ime in priimek",
    email: "E-naslov",
    phone: "Telefon (neobvezno)",
    consent:
      "Strinjam se, da Nuveli Studio moje podatke uporabi za pripravo in dostavo Home DNA™ Reporta ter stik v zvezi z mojim projektom.",
    next: "Prikaži oceno in pripravi PDF",
    errors: {
      name: "Vpišite vsaj dva znaka.",
      email: "Vpišite veljaven e-naslov.",
      consent: "Za pripravo poročila potrebujemo vaše soglasje.",
      config:
        "Trenutno ni mogoče nadaljevati. Poskusite znova pozneje ali nam pišite na info@nuvelistudio.com.",
      verify: "Počakajte, da se varnostno preverjanje zaključi.",
      widget: "Varnostnega preverjanja ni bilo mogoče naložiti.",
    },
  },
  hr: {
    eyebrow: "Posljednji korak",
    headline: "Na koju adresu šaljemo PDF s procjenom?",
    support:
      "Nakon slanja ovdje ćete vidjeti okvirnu procjenu troškova. Moći ćete preuzeti izvještaj s preporukama i odabrati termin konzultacija.",
    retry: "Ponovi provjeru",
    name: "Ime i prezime",
    email: "E-mail",
    phone: "Telefon (neobavezno)",
    consent:
      "Slažem se da Nuveli Studio koristi moje podatke za pripremu i dostavu Home DNA™ Reporta te kontakt vezan uz moj projekt.",
    next: "Prikaži procjenu i pripremi PDF",
    errors: {
      name: "Unesite najmanje dva znaka.",
      email: "Unesite valjanu e-mail adresu.",
      consent: "Za pripremu izvještaja potrebna je vaša suglasnost.",
      config:
        "Trenutačno nije moguće nastaviti. Pokušajte ponovno kasnije ili nam pišite na info@nuvelistudio.com.",
      verify: "Pričekajte da sigurnosna provjera završi.",
      widget: "Sigurnosnu provjeru nije bilo moguće učitati.",
    },
  },
  en: {
    eyebrow: "Final step",
    headline: "Where should we email your estimate?",
    support:
      "After submitting, you’ll see your estimated costs here. You can download your PDF with recommendations and choose a consultation time.",
    retry: "Retry verification",
    name: "Full name",
    email: "Email",
    phone: "Phone (optional)",
    consent:
      "I agree that Nuveli Studio may use my data to prepare and deliver the Home DNA™ Report and contact me about my project.",
    next: "Show estimate and prepare PDF",
    errors: {
      name: "Enter at least two characters.",
      email: "Enter a valid email address.",
      consent: "We need your consent to prepare the report.",
      config:
        "You cannot continue right now. Please try again later or email us at info@nuvelistudio.com.",
      verify: "Wait for the security check to finish.",
      widget: "The security check could not be loaded.",
    },
  },
} as const;

export function ContactScreen({
  value,
  locale = "sl",
  onSubmit,
  onBack,
}: {
  value: ContactState;
  locale?: Locale;
  onSubmit: (contact: ContactState) => void;
  onBack: (draft: ContactState) => void;
}) {
  const [form, setForm] = useState<ContactState>({ ...value, turnstileToken: "" });
  const [attempted, setAttempted] = useState(false);
  const [widgetFailed, setWidgetFailed] = useState(false);
  const [widgetKey, setWidgetKey] = useState(0);
  const t = copy[locale];
  const set = (patch: Partial<ContactState>) => setForm((prev) => ({ ...prev, ...patch }));
  const name = form.name.trim();
  const email = form.email.trim();
  const errors = {
    name: name.length < 2 || name.length > 100 ? t.errors.name : null,
    email: !emailSchema.safeParse(email).success ? t.errors.email : null,
    consent: !form.consent ? t.errors.consent : null,
    verification: !turnstileSiteKey
      ? t.errors.config
      : widgetFailed
        ? t.errors.widget
        : !form.turnstileToken
          ? t.errors.verify
          : null,
  };
  const handleNext = () => {
    setAttempted(true);
    const invalid = Object.entries(errors).find(([, error]) => error);
    if (invalid) {
      document.getElementById("contact-" + invalid[0])?.focus();
      return;
    }
    onSubmit({ ...form, name, email, phone: form.phone.trim() });
  };

  return (
    <ScreenShell screenKey="contact" eyebrow={t.eyebrow} headline={t.headline} support={t.support}>
      <form
        className="mt-8 max-w-xl"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          handleNext();
        }}
      >
        {(["name", "email", "phone"] as const).map((field) => {
          const error = attempted && field !== "phone" ? errors[field] : null;
          return (
            <div key={field} className="mt-7">
              <label htmlFor={"contact-" + field} className="eyebrow block">
                {t[field]}
              </label>
              <input
                id={"contact-" + field}
                name={field}
                type={field === "name" ? "text" : field === "phone" ? "tel" : "email"}
                autoComplete={field === "phone" ? "tel" : field}
                maxLength={field === "name" ? 100 : field === "phone" ? 40 : 255}
                required={field !== "phone"}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? field + "-error" : undefined}
                value={form[field]}
                onChange={(e) => set({ [field]: e.target.value })}
                className={fieldClass}
              />
              {error && (
                <p role="alert" id={field + "-error"} className="mt-2 text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>
          );
        })}
        <label className="mt-7 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted-foreground">
          <input
            id="contact-consent"
            required
            type="checkbox"
            name="consent"
            checked={form.consent}
            aria-invalid={attempted && !form.consent}
            aria-describedby={attempted && !form.consent ? "consent-error" : undefined}
            onChange={(e) => set({ consent: e.target.checked })}
            className="mt-0.5 size-5 shrink-0 scroll-mt-24 accent-[currentColor]"
          />
          <span>{t.consent}</span>
        </label>
        {attempted && errors.consent && (
          <p role="alert" id="consent-error" className="mt-2 text-sm text-destructive">
            {errors.consent}
          </p>
        )}
        <div id="contact-verification" className="mt-6 scroll-mt-24" tabIndex={-1}>
          {turnstileSiteKey && (
            <TurnstileWidget
              key={widgetKey}
              siteKey={turnstileSiteKey}
              locale={locale}
              onVerify={(turnstileToken) => {
                set({ turnstileToken });
                if (turnstileToken) setWidgetFailed(false);
              }}
              onError={() => {
                set({ turnstileToken: "" });
                setWidgetFailed(true);
              }}
            />
          )}
          {(attempted || widgetFailed || !turnstileSiteKey) && errors.verification && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {errors.verification}
            </p>
          )}
          {widgetFailed && (
            <button
              type="button"
              className="min-h-11 text-sm underline"
              onClick={() => {
                setWidgetFailed(false);
                setWidgetKey((key) => key + 1);
              }}
            >
              {t.retry}
            </button>
          )}
        </div>
        <DiscoveryNavigation
          locale={locale}
          onBack={() => onBack({ ...form, turnstileToken: "" })}
          submit
          nextLabel={t.next}
        />
      </form>
    </ScreenShell>
  );
}

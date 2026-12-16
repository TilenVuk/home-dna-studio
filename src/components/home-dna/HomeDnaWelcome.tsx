import { ArrowRight, Check, Clock3 } from "lucide-react";
import heroInterior from "@/assets/hero-interior.jpg";
import heroWebp768 from "@/assets/hero-interior-768.webp";
import heroWebp1280 from "@/assets/hero-interior-1280.webp";
import heroWebp1920 from "@/assets/hero-interior-1920.webp";
import type { welcomeCopy } from "./homeDnaData";
import type { Locale } from "@/lib/i18n";

const localizedWelcome: Record<Locale, typeof welcomeCopy> = {
  sl: {
    eyebrow: "Home DNA™",
    headline: "Koliko bo stala oprema vašega doma?",
    body: "Izberite prostore in opišite svoje želje. Po e‑pošti boste prejeli PDF z okvirno oceno stroškov in priporočili za vaš dom.",
    benefits: [
      "Razpon cen glede na prostore, materiale in raven izvedbe",
      "Predlogi za razporeditev in shranjevanje",
      "Smernice za izbiro sloga in materialov",
    ],
    time: "Brezplačno · 5–15 minut",
    cta: "Začnite izračun",
  },
  hr: {
    eyebrow: "Home DNA™",
    headline: "Koliko će koštati opremanje vašeg doma?",
    body: "Odaberite prostorije i opišite svoje želje. E-poštom ćete dobiti PDF s okvirnim rasponom troškova i preporukama za vaš dom.",
    benefits: [
      "Procjena prema odabranim prostorijama, materijalima i razini izvedbe",
      "Prijedlozi za raspored i pohranu stvari",
      "Smjernice za odabir stila i materijala",
    ],
    time: "Besplatno · 5–15 minuta",
    cta: "Započnite izračun",
  },
  en: {
    eyebrow: "Home DNA™",
    headline: "How much will it cost to furnish your home?",
    body: "Choose your rooms and tell us what you have in mind. We’ll email you a PDF with an estimated price range and recommendations for your home.",
    benefits: [
      "An estimate based on your rooms, materials and level of finish",
      "Suggestions for layout and storage",
      "Guidance on style and materials",
    ],
    time: "Free · 5–15 minutes",
    cta: "Start your estimate",
  },
};

export function HomeDnaWelcome({
  onStart,
  locale = "sl",
}: {
  onStart: () => void;
  locale?: Locale;
}) {
  const copy = localizedWelcome[locale];
  const alt =
    locale === "hr"
      ? "Suvremen interijer s namještajem po mjeri u hrastovom dekoru"
      : locale === "en"
        ? "Contemporary interior with custom oak furniture"
        : "Sodoben interier s hrastovim pohištvom po meri";

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-x-16">
      <div className="lg:self-end">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="display-lg mt-4 max-w-[18ch] text-balance lg:mt-6">{copy.headline}</h1>
        <p className="mt-5 max-w-[50ch] text-base leading-relaxed text-muted-foreground lg:text-lg">
          {copy.body}
        </p>

        <p className="mt-6 flex items-center gap-2 text-sm font-medium text-forest">
          <Clock3 size={16} aria-hidden="true" />
          {copy.time}
        </p>
        <button
          type="button"
          onClick={onStart}
          className="mt-4 inline-flex min-h-14 w-full items-center justify-center gap-4 rounded-full bg-primary px-8 py-4 text-base font-medium text-primary-foreground transition-colors hover:bg-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 motion-reduce:transition-none sm:w-auto"
        >
          {copy.cta}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>

      <picture className="block lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
        <source
          type="image/webp"
          srcSet={`${heroWebp768} 768w, ${heroWebp1280} 1280w, ${heroWebp1920} 1920w`}
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
        <img
          src={heroInterior}
          alt={alt}
          width={1920}
          height={1200}
          fetchPriority="high"
          decoding="async"
          className="aspect-[4/3] w-full object-cover sm:aspect-[16/9] lg:aspect-[4/5] lg:max-h-[72vh]"
        />
      </picture>

      <ul className="lg:col-start-1 lg:row-start-2">
        {copy.benefits.map((benefit) => (
          <li
            key={benefit}
            className="flex items-start gap-3 border-t border-border py-4 text-sm last:border-b"
          >
            <Check size={16} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" />
            {benefit}
          </li>
        ))}
      </ul>
    </div>
  );
}

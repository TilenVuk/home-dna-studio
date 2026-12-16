import { HomeDnaLink } from "@/components/HomeDnaLink";
import { ArrowDownRight } from "lucide-react";

import heroImage from "@/assets/hero-interior.jpg";
import heroWebp768 from "@/assets/hero-interior-768.webp";
import heroWebp1280 from "@/assets/hero-interior-1280.webp";
import heroWebp1920 from "@/assets/hero-interior-1920.webp";
import { getSiteCopy } from "@/content/siteLocalized";
import type { Locale } from "@/lib/i18n";

export function Hero({ locale = "sl" }: { locale?: Locale }) {
  const t = getSiteCopy(locale).hero;

  return (
    <section id="top" className="relative min-h-[100svh] w-full overflow-hidden">
      <picture className="absolute inset-0 block h-full w-full">
        <source
          type="image/webp"
          srcSet={`${heroWebp768} 768w, ${heroWebp1280} 1280w, ${heroWebp1920} 1920w`}
          sizes="100vw"
        />
        <img
          src={heroImage}
          alt={t.imageAlt}
          width={1920}
          height={1200}
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/45 to-foreground/35" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-end px-6 pb-16 pt-32 md:px-10 md:pb-20">
        <p className="eyebrow text-background/80">Nuveli Studio — Home DNA™</p>
        <h1 className="display-xl mt-5 max-w-[16ch] text-balance text-background">{t.headline}</h1>
        <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-background/95 md:text-lg">
          {t.sub}
        </p>

        <div className="mt-8">
          <HomeDnaLink
            locale={locale}
            pageKey="home"
            placement="home_hero"
            className="inline-flex min-h-14 w-full max-w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-background px-5 py-4 text-center text-sm sm:text-base font-medium leading-snug text-foreground transition-transform duration-300 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-background focus-visible:ring-offset-4 focus-visible:ring-offset-foreground md:px-11 md:py-6 md:text-lg"
          >
            {t.primaryCta}
            <ArrowDownRight className="shrink-0" size={19} />
          </HomeDnaLink>
        </div>
        <p className="mt-4 max-w-[54ch] text-sm leading-relaxed text-background/95">{t.note}</p>
      </div>
    </section>
  );
}

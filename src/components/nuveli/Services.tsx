import { HomeDnaLink } from "@/components/HomeDnaLink";
import { ChefHat, Shirt, Sofa, Home, ArrowRight } from "lucide-react";
import { getSiteCopy } from "@/content/siteLocalized";
import type { Locale } from "@/lib/i18n";
import { Reveal } from "./Reveal";

const icons = [ChefHat, Shirt, Sofa, Home];

export function Services({ locale = "sl" }: { locale?: Locale }) {
  const t = getSiteCopy(locale).services;
  const placements = ["home_kitchen", "home_wardrobes", "home_living", "home_whole"] as const;

  return (
    <section id="services" className="mx-auto max-w-[1400px] px-6 py-28 md:px-10 md:py-40">
      <Reveal>
        <p className="eyebrow">{t.eyebrow}</p>
        <h2 className="display-lg mt-6 max-w-[20ch]">{t.title}</h2>
      </Reveal>

      <div className="mt-16 grid gap-px bg-border md:grid-cols-2 xl:grid-cols-4">
        {t.items.map((s, i) => {
          const Icon = icons[i % icons.length]!;
          return (
            <Reveal
              key={s.title}
              delay={i * 80}
              className="group bg-background p-8 transition-colors duration-500 hover:bg-sand md:p-10"
            >
              <Icon size={22} strokeWidth={1.4} className="text-forest" />
              <h3 className="mt-14 text-2xl">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              <div className="mt-5">
                <HomeDnaLink
                  locale={locale}
                  pageKey="home"
                  placement={placements[i]!}
                  className="inline-flex min-h-12 items-center gap-2 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span>{t.cta}</span>
                  <ArrowRight
                    size={16}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </HomeDnaLink>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

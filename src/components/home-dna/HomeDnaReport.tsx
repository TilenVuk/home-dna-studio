import type { HomeDnaReportData, HomeDnaState } from "./homeDnaTypes";
import type { Locale } from "@/lib/i18n";
import { describeEstimate } from "./reportSummary";
import { resolveReportImages, type ReportImageAsset } from "./reportImages";

const copy = {
  sl: {
    sections: [
      "Dobrodošli v vašem Home DNA™",
      "Vaš življenjski slog",
      "Vaš slog",
      "Zakaj bo ta dom deloval za vas",
      "Priporočila za izbrane prostore",
      "Okvirna investicija",
      "Naslednji koraki",
    ],
    estimated: "Ocenjena investicija",
    level: "Raven izvedbe",
  },
  hr: {
    sections: [
      "Dobro došli u vaš Home DNA™",
      "Vaš životni stil",
      "Vaš stil",
      "Zašto će ovaj dom funkcionirati za vas",
      "Preporuke za odabrane prostore",
      "Okvirna investicija",
      "Sljedeći koraci",
    ],
    estimated: "Procijenjena investicija",
    level: "Razina izvedbe",
  },
  en: {
    sections: [
      "Welcome to your Home DNA™",
      "Your lifestyle",
      "Your style",
      "Why this home will work for you",
      "Recommendations for selected spaces",
      "Indicative investment",
      "Next steps",
    ],
    estimated: "Estimated investment",
    level: "Execution level",
  },
} as const;

export function HomeDnaReport({
  state,
  locale,
  report,
}: {
  state: HomeDnaState;
  locale: Locale;
  report: HomeDnaReportData;
}) {
  const t = copy[locale];
  const images = resolveReportImages(state, report);
  const { display: investmentRange, executionLevel, exclusion } = describeEstimate(state, locale);
  return (
    <article className="mt-14 border-t border-border pt-10">
      <ReportImage image={images.cover} className="aspect-[16/9] lg:aspect-[16/6]" />
      <Section index="01" title={t.sections[0]} body={report.intro} />
      <Section index="02" title={t.sections[1]} body={report.lifestyle}>
        <ReportImage image={images.lifestyle} className="mt-8 aspect-[16/7]" />
      </Section>
      <Section index="03" title={t.sections[2]} body={report.style}>
        <div className={`mt-8 grid gap-4 ${images.style.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {images.style.map((image) => (
            <ReportImage key={image.id} image={image} className="aspect-[4/3]" />
          ))}
        </div>
      </Section>
      <Section index="04" title={t.sections[3]} body={report.why} />
      {report.rooms.length > 0 && (
        <Section index="05" title={t.sections[4]}>
          <div className="mt-8 grid gap-10 sm:grid-cols-2">
            {report.rooms.map((room) => {
              const image = images.rooms[room.key];
              return (
                <div key={room.key} className="overflow-hidden rounded-2xl border border-border">
                  {image && <ReportImage image={image} className="aspect-[4/3] rounded-none" />}
                  <div className="p-6">
                    <h4 className="font-display text-lg">{room.label}</h4>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                      {room.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Section>
      )}
      <Section index="06" title={t.sections[5]}>
        <ReportImage image={images.investment} className="mt-8 aspect-[16/7]" />
        <dl className="mt-8 grid gap-8 sm:grid-cols-2">
          <div>
            <dt className="eyebrow">{t.estimated}</dt>
            <dd className="mt-3 font-display text-2xl">{investmentRange}</dd>
          </div>
          <div>
            <dt className="eyebrow">{t.level}</dt>
            <dd className="mt-3 font-display text-2xl">{executionLevel}</dd>
          </div>
        </dl>
        {exclusion && <p className="mt-6 text-muted-foreground">{exclusion}</p>}
        <p className="mt-4 whitespace-pre-line text-muted-foreground">{report.investment}</p>
      </Section>
      <Section index="07" title={t.sections[6]}>
        <ol className="mt-8">
          {report.nextSteps.map((step, index) => (
            <li key={`${step.title}-${index}`} className="flex gap-6 border-t py-6">
              <span className="eyebrow">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h4 className="font-display text-lg">{step.title}</h4>
                <p className="mt-2 whitespace-pre-line text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 whitespace-pre-line">{report.closing}</p>
      </Section>
    </article>
  );
}

function ReportImage({ image, className = "" }: { image: ReportImageAsset; className?: string }) {
  return (
    <img
      src={image.src}
      alt={image.alt}
      loading="lazy"
      className={`w-full rounded-2xl object-cover ${className}`}
    />
  );
}

function Section({
  index,
  title,
  body,
  children,
}: {
  index: string;
  title: string;
  body?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="mb-16">
      <p className="eyebrow">{index}</p>
      <h3 className="display-sm mt-4 font-display text-3xl">{title}</h3>
      {body && <p className="mt-6 whitespace-pre-line text-muted-foreground">{body}</p>}
      {children}
    </section>
  );
}

import type { Locale } from "@/lib/i18n";

export function HomeDnaProgress({ value, locale }: { value: number; locale: Locale }) {
  return (
    <div
      className="h-px w-full bg-border"
      role="progressbar"
      aria-label={
        locale === "en"
          ? "Home DNA™ progress"
          : locale === "hr"
            ? "Napredak Home DNA™"
            : "Napredek Home DNA™"
      }
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
    >
      <div
        className="h-px bg-foreground transition-[width] duration-700 ease-out motion-reduce:transition-none"
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  );
}

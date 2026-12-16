import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { localizePath, type Locale } from "@/lib/i18n";
import type { DnaPlacement } from "@/lib/analytics.functions";
import { dnaLinkState, trackDnaClick } from "@/lib/useAnalytics";

export function HomeDnaLink({
  locale,
  pageKey,
  placement,
  children,
  className,
  onClick,
}: {
  locale: Locale;
  pageKey: string;
  placement: DnaPlacement;
  children: ReactNode;
  className: string;
  onClick?: () => void;
}) {
  return (
    <Link
      to={localizePath(locale, "/home-dna")}
      state={dnaLinkState(pageKey, placement)}
      onClick={() => {
        onClick?.();
        trackDnaClick(pageKey, placement);
      }}
      className={className}
    >
      {children}
    </Link>
  );
}

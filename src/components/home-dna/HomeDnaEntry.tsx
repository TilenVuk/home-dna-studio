import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n";
import { resumeQuestionnaire, retryQuestionnaire, useAnalytics } from "@/lib/useAnalytics";
import { HomeDnaLayout } from "./HomeDnaLayout";
import { HomeDnaWelcome } from "./HomeDnaWelcome";

type Discovery = typeof import("./HomeDnaDiscovery").HomeDnaDiscovery;

const copy = {
  sl: {
    loading: "Pripravljamo vprašanja o vašem domu …",
    error: "Vprašanj ni bilo mogoče naložiti.",
    retry: "Poskusite znova",
  },
  hr: {
    loading: "Pripremamo pitanja o vašem domu …",
    error: "Nije moguće učitati pitanja.",
    retry: "Pokušajte ponovno",
  },
  en: {
    loading: "Preparing questions about your home …",
    error: "We couldn’t load the questions.",
    retry: "Try again",
  },
};

export function HomeDnaEntry({ locale = "sl" }: { locale?: Locale }) {
  const [phase, setPhase] = useState<"welcome" | "loading" | "failed">("welcome");
  const [Questionnaire, setQuestionnaire] = useState<Discovery | null>(null);
  const viewTracked = useRef(false);
  const track = useAnalytics(locale, "home-dna");
  const t = copy[locale];

  useEffect(() => {
    if (viewTracked.current) return;
    viewTracked.current = true;
    if (resumeQuestionnaire()) {
      setPhase("loading");
      return;
    }
    track("home_dna_view", { screenKey: "welcome", stepIndex: 0 });
  }, [track]);

  useEffect(() => {
    if (phase !== "loading") return;
    let cancelled = false;
    import("./HomeDnaDiscovery").then(
      ({ HomeDnaDiscovery }) => {
        if (!cancelled) setQuestionnaire(() => HomeDnaDiscovery);
      },
      () => {
        if (cancelled) return;
        setPhase("failed");
        track("home_dna_error", {
          screenKey: "welcome",
          details: { stage: "questionnaire", result: "failed", errorCode: "LOAD_FAILED" },
        });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [phase, track]);

  if (Questionnaire) return <Questionnaire locale={locale} startAfterWelcome />;

  return (
    <HomeDnaLayout progress={0} locale={locale}>
      {phase === "welcome" ? (
        <HomeDnaWelcome
          locale={locale}
          onStart={() => {
            setPhase("loading");
            track("home_dna_start", { screenKey: "welcome", stepIndex: 0 });
          }}
        />
      ) : (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-6 text-center">
          {phase === "failed" ? (
            <>
              <p role="alert">{t.error}</p>
              <button
                type="button"
                autoFocus
                onClick={retryQuestionnaire}
                className="min-h-12 rounded-full bg-primary px-7 py-3 text-primary-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
              >
                {t.retry}
              </button>
            </>
          ) : (
            <p className="text-muted-foreground" role="status">
              {t.loading}
            </p>
          )}
        </div>
      )}
    </HomeDnaLayout>
  );
}

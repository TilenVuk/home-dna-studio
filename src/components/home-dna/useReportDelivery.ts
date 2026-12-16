import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateHomeDnaReport, type HomeDnaReport as Report } from "@/lib/homeDnaReport.functions";
import { submitHomeDna } from "@/lib/homeDnaSubmission.functions";
import { buildReportInput, describeEstimate } from "./reportSummary";
import { resolveReportImages } from "./reportImages";
import type { HomeDnaState } from "./homeDnaTypes";
import type { Locale } from "@/lib/i18n";
import { useAnalytics } from "@/lib/useAnalytics";

type Phase =
  | "report"
  | "pdf"
  | "sending"
  | "sent"
  | "report-error"
  | "pdf-error"
  | "email-error"
  | "studio-error";

export function useReportDelivery(state: HomeDnaState, locale: Locale) {
  const track = useAnalytics(locale, "home-dna");
  const generate = useServerFn(generateHomeDnaReport);
  const submit = useServerFn(submitHomeDna);
  const [report, setReport] = useState<Report | null>(null);
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [phase, setPhase] = useState<Phase>("report");
  const [downloadUrl, setDownloadUrl] = useState<string>();
  const started = useRef(false);
  const busy = useRef(false);
  const recorded = useRef(false);
  const submissionId = useRef<string | null>(null);
  const pdfFilename = `Nuveli-Studio-Home-DNA-Report-${locale}.pdf`;

  useEffect(() => {
    if (!pdf) return;
    const url = URL.createObjectURL(pdf);
    setDownloadUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pdf]);

  // A retry resumes at the first missing artifact. The server uses this ID to
  // retry only the recipients whose messages have not already been sent.
  const prepareAndSubmit = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    let stage: "report" | "pdf" | "submission" = "report";
    try {
      const reportInput = buildReportInput(state, locale);
      let currentReport = report;
      if (!currentReport) {
        setPhase("report");
        track("home_dna_report_generation_started", { details: { stage } });
        currentReport = await withTimeout(
          generate({ data: reportInput }),
          120_000,
          "REPORT_TIMEOUT",
        );
        setReport(currentReport);
        track("home_dna_report_generated", { details: { stage, result: "success" } });
      }

      stage = "pdf";
      let currentPdf = pdf;
      if (!currentPdf) {
        setPhase("pdf");
        currentPdf = await withTimeout(
          createPdfBlob(state, currentReport, locale),
          120_000,
          "PDF_TIMEOUT",
        );
        if (!currentPdf.size) throw new Error("EMPTY_PDF");
        setPdf(currentPdf);
        track("home_dna_pdf_generated", { details: { stage, result: "success" } });
      }

      stage = "submission";
      setPhase("sending");
      submissionId.current ??= crypto.randomUUID();
      const result = await withTimeout(
        submit({
          data: {
            submissionId: submissionId.current,
            locale,
            contact: {
              name: state.contact.name,
              email: state.contact.email,
              phone: state.contact.phone,
              consent: state.contact.consent,
            },
            answers: buildStoredAnswers(state),
            summary: reportInput.projectSummary,
            report: currentReport,
            pdfBase64: await blobToBase64(currentPdf),
            pdfFilename,
          },
        }),
        90_000,
        "SUBMISSION_TIMEOUT",
      );

      const deliveryResult = result.delivered
        ? "sent"
        : result.customerEmailStatus === "sent" || result.internalEmailStatus === "sent"
          ? "partial"
          : "failed";
      if (!recorded.current) {
        recorded.current = true;
        track("home_dna_complete", {
          submissionId: result.submissionId,
          details: { stage: "submission", result: deliveryResult },
        });
      }
      if (result.delivered) {
        setPhase("sent");
        track("home_dna_step_complete", {
          screenKey: "report-delivery",
          submissionId: result.submissionId,
          details: { stage, result: "sent" },
        });
      } else {
        setPhase(result.customerEmailStatus === "sent" ? "studio-error" : "email-error");
        track("home_dna_error", {
          details: { stage, result: deliveryResult, errorCode: "EMAIL_INCOMPLETE" },
        });
      }
    } catch (error) {
      const timeout = error instanceof Error && error.message.endsWith("_TIMEOUT");
      track("home_dna_error", {
        details: { stage, result: "failed", errorCode: timeout ? "TIMEOUT" : "PREPARATION_FAILED" },
      });
      setPhase(stage === "report" ? "report-error" : stage === "pdf" ? "pdf-error" : "email-error");
    } finally {
      busy.current = false;
    }
  }, [generate, locale, pdf, pdfFilename, report, state, submit, track]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void prepareAndSubmit();
  }, [prepareAndSubmit]);

  const onDownload = () => track("home_dna_pdf_download", { details: { stage: "download" } });
  return { phase, report, downloadUrl, pdfFilename, onDownload, retry: prepareAndSubmit };
}

async function createPdfBlob(state: HomeDnaState, report: Report, locale: Locale) {
  const { generateHomeDnaPdf } = await import("./reportPdf");
  const estimate = describeEstimate(state, locale);
  return generateHomeDnaPdf({
    report,
    images: resolveReportImages(state, report),
    customerName: state.contact.name,
    estimate,
    locale,
  });
}

function buildStoredAnswers(state: HomeDnaState): Record<string, unknown> {
  const { contact: _contact, ...answers } = state;
  return JSON.parse(JSON.stringify(answers)) as Record<string, unknown>;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      const separator = result.indexOf(",");
      if (separator < 0) return reject(new Error("PDF encoding failed"));
      resolve(result.slice(separator + 1));
    };
    reader.onerror = () => reject(reader.error ?? new Error("PDF encoding failed"));
    reader.readAsDataURL(blob);
  });
}

async function withTimeout<T>(
  promise: Promise<T>,
  milliseconds: number,
  message: string,
): Promise<T> {
  let timeoutId: number | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = window.setTimeout(() => reject(new Error(message)), milliseconds);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timeoutId !== undefined) window.clearTimeout(timeoutId);
  }
}

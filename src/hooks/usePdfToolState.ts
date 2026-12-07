"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ProcessedOutput, ProcessingState } from "@/types/tool";
import type { ValidatedFileEntry } from "@/components/tools/FileUpload";
import { formatFriendlyPdfError } from "@/lib/file-validation/pdf-validation";
import { revokeUrlSafely } from "@/lib/downloads/download";

export function usePdfToolState() {
  const [files, setFiles] = useState<ValidatedFileEntry[]>([]);
  const [state, setState] = useState<ProcessingState>("idle");
  const [progress, setProgress] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [output, setOutputState] = useState<ProcessedOutput | null>(null);
  const outputRef = useRef<ProcessedOutput | null>(null);

  const revokeOutputUrls = useCallback((target: ProcessedOutput | null) => {
    if (!target) return;
    revokeUrlSafely(target.previewUrl);
    if (target.additionalFiles) {
      for (const f of target.additionalFiles) {
        revokeUrlSafely(f.previewUrl);
      }
    }
  }, []);

  const setOutput = useCallback(
    (next: ProcessedOutput | null) => {
      if (outputRef.current && outputRef.current !== next) {
        revokeOutputUrls(outputRef.current);
      }
      outputRef.current = next;
      setOutputState(next);
    },
    [revokeOutputUrls]
  );

  useEffect(() => {
    return () => {
      revokeOutputUrls(outputRef.current);
    };
  }, [revokeOutputUrls]);

  const resetAll = useCallback(() => {
    setFiles([]);
    setState("idle");
    setProgress(null);
    setStatusMessage("");
    setErrorMessage("");
    setOutput(null);
  }, [setOutput]);

  const setValidationError = useCallback((msg: string) => {
    setState("error");
    setErrorMessage(msg);
  }, []);

  const runProcessor = useCallback(
    async (
      message: string,
      task: (reportProgress: (pct: number | null) => void) => Promise<ProcessedOutput>
    ) => {
      setState("processing");
      setProgress(null);
      setStatusMessage(message);
      setErrorMessage("");
      setOutput(null);

      try {
        const result = await task((pct) => setProgress(pct));
        setOutput(result);
        setState("completed");
        setStatusMessage("Completed! Your file is ready to preview and download.");
        setProgress(100);
      } catch (err) {
        setState("error");
        setErrorMessage(formatFriendlyPdfError(err));
        setProgress(null);
      }
    },
    [setOutput]
  );

  return {
    files,
    setFiles,
    state,
    setState,
    progress,
    statusMessage,
    errorMessage,
    output,
    setOutput,
    resetAll,
    setValidationError,
    runProcessor,
  };
}

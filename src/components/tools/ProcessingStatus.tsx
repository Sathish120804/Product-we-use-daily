"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import type { ProcessingState } from "@/types/tool";

interface ProcessingStatusProps {
  state: ProcessingState;
  message?: string;
  progress?: number | null; // null/undefined = honest indeterminate indicator
  errorMessage?: string;
}

export function ProcessingStatus({
  state,
  message,
  progress,
  errorMessage,
}: ProcessingStatusProps) {
  if (state === "idle" || state === "selected") return null;

  if (state === "error") {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100"
      >
        <AlertTriangle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold">Processing failed</p>
          <p className="mt-0.5 text-red-800 dark:text-red-200">
            {errorMessage || "An error occurred while processing your document."}
          </p>
        </div>
      </div>
    );
  }

  if (state === "validating" || state === "processing") {
    const hasDeterministicProgress = typeof progress === "number" && progress >= 0 && progress <= 100;
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900 dark:bg-indigo-950/40"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-medium text-indigo-950 dark:text-indigo-100">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>
              {message || (state === "validating" ? "Validating PDF..." : "Processing locally in browser...")}
            </span>
          </div>
          {hasDeterministicProgress && (
            <span className="text-xs font-semibold tabular-nums text-indigo-700 dark:text-indigo-300">
              {Math.round(progress)}%
            </span>
          )}
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-indigo-200/70 dark:bg-indigo-900/60">
          {hasDeterministicProgress ? (
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-200 dark:bg-indigo-400"
              style={{ width: `${Math.round(progress)}%` }}
            />
          ) : (
            <div className="h-full w-1/3 animate-pulse rounded-full bg-indigo-600 dark:bg-indigo-400" />
          )}
        </div>
      </div>
    );
  }

  if (state === "completed") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
      >
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <span>{message || "Completed! Your file is ready to preview and download."}</span>
      </div>
    );
  }

  return null;
}

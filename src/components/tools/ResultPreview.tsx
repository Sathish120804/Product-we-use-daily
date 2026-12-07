"use client";

import React, { useState } from "react";
import { Archive, Check, Copy, Download, FileCheck, RotateCcw } from "lucide-react";
import type { ProcessedOutput } from "@/types/tool";
import { buildZipBlob, triggerBlobDownload } from "@/lib/downloads/download";
import { formatBytes } from "@/lib/utils/format";
import { DownloadButton } from "./DownloadButton";
import { Button } from "@/components/ui/Button";
import { SupportDeveloper } from "@/components/home/SupportDeveloper";

interface ResultPreviewProps {
  output: ProcessedOutput;
  onReset: () => void;
}

export function ResultPreview({ output, onReset }: ResultPreviewProps) {
  const [copied, setCopied] = useState(false);
  const [zipping, setZipping] = useState(false);

  const handleCopyText = async () => {
    if (!output.textContent) return;
    await navigator.clipboard.writeText(output.textContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    if (!output.additionalFiles || output.additionalFiles.length === 0) return;
    setZipping(true);
    try {
      const zipBlob = await buildZipBlob(
        output.additionalFiles.map((f) => ({ filename: f.filename, blob: f.blob }))
      );
      const base = output.filename.replace(/\.[^.]+$/, "") || "results";
      triggerBlobDownload(zipBlob, `${base}.zip`);
    } finally {
      setZipping(false);
    }
  };

  const isPdf = output.mimeType === "application/pdf";
  const isImage = output.mimeType.startsWith("image/");

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            <FileCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              {output.filename}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {formatBytes(output.sizeBytes)}
              {typeof output.pageCount === "number" && (
                <> &middot; {output.pageCount} {output.pageCount === 1 ? "page" : "pages"}</>
              )}
              {output.summary && <> &middot; {output.summary}</>}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DownloadButton
            blob={output.blob}
            filename={output.filename}
            sizeBytes={output.sizeBytes}
            label={output.additionalFiles?.length ? "Download Main File" : "Download"}
          />
          {output.additionalFiles && output.additionalFiles.length > 1 && (
            <Button variant="secondary" size="lg" onClick={() => void handleDownloadZip()} disabled={zipping}>
              <Archive className="h-4 w-4" aria-hidden="true" />
              <span>{zipping ? "Building ZIP..." : `Download All (${output.additionalFiles.length}) ZIP`}</span>
            </Button>
          )}
          <Button variant="outline" size="lg" onClick={onReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </div>

      {/* Text Content Preview */}
      {typeof output.textContent === "string" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Extracted Output
            </span>
            <Button variant="outline" size="sm" onClick={() => void handleCopyText()}>
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied" : "Copy Text"}</span>
            </Button>
          </div>
          <pre className="max-h-80 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-800 whitespace-pre-wrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
            {output.textContent || "(No selectable text found)"}
          </pre>
        </div>
      )}

      {/* Multiple File Grid Preview */}
      {output.additionalFiles && output.additionalFiles.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {output.additionalFiles.map((file, idx) => (
            <div
              key={`${file.filename}-${idx}`}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
            >
              {file.previewUrl && file.mimeType.startsWith("image/") && (
                <div className="mb-2.5 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={file.previewUrl}
                    alt={file.filename}
                    className="h-40 w-full object-contain"
                  />
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-900 dark:text-white">
                    {file.filename}
                  </p>
                  <p className="text-[11px] text-slate-500">{formatBytes(file.sizeBytes)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(file.blob, file.filename)}
                  aria-label={`Download ${file.filename}`}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Single Image Preview */}
      {isImage && output.previewUrl && !output.additionalFiles?.length && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={output.previewUrl}
            alt={output.filename}
            className="mx-auto max-h-[420px] rounded-lg object-contain"
          />
        </div>
      )}

      {/* Single PDF Inline Preview */}
      {isPdf && output.previewUrl && !output.additionalFiles?.length && (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
          <iframe
            src={output.previewUrl}
            title={`Preview of ${output.filename}`}
            className="h-[460px] w-full bg-slate-100 dark:bg-slate-950"
          />
        </div>
      )}

      {/* Non-blocking support prompt after download is visible */}
      <SupportDeveloper compact />
    </div>
  );
}

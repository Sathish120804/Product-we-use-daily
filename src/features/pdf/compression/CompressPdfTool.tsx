"use client";

import React, { useState } from "react";
import { Minimize2 } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { compressPdfWithMuPdf, type CompressionLevel } from "@/lib/pdf/mupdf-client";
import { formatBytes, stripPdfExtension } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const PRESETS: Array<{ id: CompressionLevel; title: string; desc: string }> = [
  {
    id: "lossless",
    title: "Lossless Structural",
    desc: "Deduplicates objects, subsets fonts, and compresses streams without reducing image quality.",
  },
  {
    id: "balanced",
    title: "Balanced Compression",
    desc: "Compresses streams and downsamples heavy pages to ~126 DPI JPEG when structural savings are small.",
  },
  {
    id: "maximum",
    title: "Maximum Compression",
    desc: "Targets smallest possible size (~90 DPI JPEG optimization for large scanned/photo PDFs).",
  },
];

export function CompressPdfTool() {
  const {
    files,
    setFiles,
    state,
    setState,
    progress,
    statusMessage,
    errorMessage,
    output,
    resetAll,
    setValidationError,
    runProcessor,
  } = usePdfToolState();

  const [level, setLevel] = useState<CompressionLevel>("balanced");

  const handleFilesSelected = (entries: ValidatedFileEntry[]) => {
    setFiles([entries[0]]);
    setState("selected");
  };

  const handleCompress = () => {
    if (!files[0]) return;
    void runProcessor("Compressing PDF locally via MuPDF WASM...", async (reportProgress) => {
      const original = files[0].file;
      const bytes = new Uint8Array(await original.arrayBuffer());
      const compressed = await compressPdfWithMuPdf(bytes, level, (pct) => reportProgress(pct));
      const blob = new Blob([compressed as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      const savedPct =
        original.size > 0
          ? Math.max(0, Math.round(((original.size - blob.size) / original.size) * 100))
          : 0;

      return {
        blob,
        filename: `${stripPdfExtension(original.name)}-compressed.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        summary:
          blob.size < original.size
            ? `Reduced from ${formatBytes(original.size)} to ${formatBytes(blob.size)} (${savedPct}% smaller)`
            : `Already well-optimized (${formatBytes(original.size)} original)`,
        previewUrl: URL.createObjectURL(blob),
      };
    });
  };

  return (
    <div className="space-y-6">
      <FileUpload
        onFilesSelected={handleFilesSelected}
        onValidationError={setValidationError}
      />

      {files.length > 0 && (
        <div className="space-y-5">
          <FileList files={files} onRemove={() => resetAll()} />

          <div>
            <p className="mb-2.5 text-sm font-semibold text-slate-900 dark:text-white">
              Compression Level
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setLevel(preset.id)}
                  className={cn(
                    "rounded-xl border p-4 text-left transition-all cursor-pointer focus-ring",
                    level === preset.id
                      ? "border-indigo-600 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900"
                  )}
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {preset.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {preset.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <Button size="lg" disabled={state === "processing"} onClick={handleCompress}>
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
            <span>Compress PDF</span>
          </Button>
        </div>
      )}

      <ProcessingStatus
        state={state}
        message={statusMessage}
        progress={progress}
        errorMessage={errorMessage}
      />
      {output && <ResultPreview output={output} onReset={resetAll} />}
    </div>
  );
}

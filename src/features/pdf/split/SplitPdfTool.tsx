"use client";

import React, { useState } from "react";
import { Scissors } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { parseSplitGroups } from "@/lib/pdf/page-ranges";
import { getPdfPageCount, splitPdfIntoGroups } from "@/lib/pdf/pdf-ops-org";
import { stripPdfExtension } from "@/lib/utils/format";

export function SplitPdfTool() {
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

  const [pageCount, setPageCount] = useState<number | null>(null);
  const [mode, setMode] = useState<"every-page" | "every-n" | "ranges">("every-page");
  const [everyN, setEveryN] = useState(2);
  const [rangeText, setRangeText] = useState("1-2, 3-4");

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const entry = entries[0];
    setFiles([entry]);
    setState("selected");
    try {
      const count = await getPdfPageCount(new Uint8Array(await entry.file.arrayBuffer()));
      setPageCount(count);
      if (count >= 2) {
        const mid = Math.ceil(count / 2);
        setRangeText(`1-${mid}, ${mid + 1}-${count}`);
      } else {
        setRangeText("1");
      }
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : "Could not read PDF.");
    }
  };

  const handleSplit = () => {
    if (!files[0]) return;
    void runProcessor("Splitting PDF into parts...", async (reportProgress) => {
      const bytes = new Uint8Array(await files[0].file.arrayBuffer());
      const total = pageCount ?? (await getPdfPageCount(bytes));
      if (total < 2 && mode !== "ranges") {
        throw new Error("This PDF only has 1 page. Upload a multi-page PDF to split it.");
      }

      let groups: number[][] = [];
      if (mode === "every-page") {
        groups = Array.from({ length: total }, (_, idx) => [idx + 1]);
      } else if (mode === "every-n") {
        const step = Math.max(1, everyN);
        for (let i = 1; i <= total; i += step) {
          const chunk: number[] = [];
          for (let p = i; p < i + step && p <= total; p++) chunk.push(p);
          groups.push(chunk);
        }
      } else {
        const parsed = parseSplitGroups(rangeText, total);
        if (!parsed.valid) throw new Error(parsed.error);
        groups = parsed.groups;
      }

      const parts = await splitPdfIntoGroups(bytes, groups, (pct) => reportProgress(pct));
      const base = stripPdfExtension(files[0].file.name);
      const additionalFiles = parts.map((part, idx) => {
        const blob = new Blob([part.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-part-${idx + 1}.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
        };
      });

      return {
        blob: additionalFiles[0].blob,
        filename: additionalFiles[0].filename,
        mimeType: "application/pdf",
        sizeBytes: additionalFiles[0].sizeBytes,
        pageCount: parts[0].pageCount,
        summary: `Created ${parts.length} PDF files`,
        additionalFiles,
      };
    });
  };

  return (
    <div className="space-y-6">
      <FileUpload onFilesSelected={(e) => void handleFilesSelected(e)} onValidationError={setValidationError} />

      {files.length > 0 && (
        <div className="space-y-5">
          <FileList
            files={files}
            pageCounts={pageCount ? { [files[0].id]: pageCount } : undefined}
            onRemove={resetAll}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { id: "every-page" as const, label: "Every single page", desc: "1 PDF per page" },
              { id: "every-n" as const, label: "Fixed page batches", desc: "Every N pages" },
              { id: "ranges" as const, label: "Custom page ranges", desc: "e.g. 1-3, 4-6" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`rounded-xl border p-3.5 text-left cursor-pointer focus-ring ${
                  mode === opt.id
                    ? "border-indigo-600 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{opt.label}</div>
                <div className="text-xs text-slate-500">{opt.desc}</div>
              </button>
            ))}
          </div>

          {mode === "every-n" && (
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Pages per split file
              </label>
              <input
                type="number"
                min={1}
                max={pageCount || 999}
                value={everyN}
                onChange={(e) => setEveryN(Math.max(1, Number(e.target.value) || 1))}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          )}

          {mode === "ranges" && (
            <div className="max-w-md">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Comma-separated page ranges (each becomes a separate PDF)
              </label>
              <input
                type="text"
                value={rangeText}
                onChange={(e) => setRangeText(e.target.value)}
                placeholder="1-3, 4-6, 7"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          )}

          <Button size="lg" disabled={state === "processing"} onClick={handleSplit}>
            <Scissors className="h-4 w-4" aria-hidden="true" />
            <span>Split PDF</span>
          </Button>
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={resetAll} />}
    </div>
  );
}

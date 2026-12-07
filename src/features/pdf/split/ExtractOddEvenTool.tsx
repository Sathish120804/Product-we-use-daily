"use client";

import React, { useState } from "react";
import { SplitSquareHorizontal } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { extractOddOrEvenPdfPages, getPdfPageCount } from "@/lib/pdf/pdf-ops-org";
import { stripPdfExtension } from "@/lib/utils/format";

export function ExtractOddEvenTool() {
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
  const [parity, setParity] = useState<"odd" | "even">("odd");

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const entry = entries[0];
    setFiles([entry]);
    setState("selected");
    try {
      setPageCount(await getPdfPageCount(new Uint8Array(await entry.file.arrayBuffer())));
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : "Could not load PDF.");
    }
  };

  const handleExtract = () => {
    if (!files[0]) return;
    void runProcessor(`Extracting ${parity} pages...`, async () => {
      const bytes = new Uint8Array(await files[0].file.arrayBuffer());
      const res = await extractOddOrEvenPdfPages(bytes, parity);
      const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      return {
        blob,
        filename: `${stripPdfExtension(files[0].file.name)}-${parity}-pages.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        pageCount: res.pageCount,
        summary: `Extracted ${res.pageCount} ${parity} pages`,
        previewUrl: URL.createObjectURL(blob),
      };
    });
  };

  return (
    <div className="space-y-6">
      <FileUpload onFilesSelected={(e) => void handleFilesSelected(e)} onValidationError={setValidationError} />

      {files.length > 0 && (
        <div className="space-y-4">
          <FileList
            files={files}
            pageCounts={pageCount ? { [files[0].id]: pageCount } : undefined}
            onRemove={resetAll}
          />

          <div className="flex flex-wrap gap-3">
            {(["odd", "even"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setParity(opt)}
                className={`rounded-xl border px-4 py-2.5 text-sm font-medium cursor-pointer focus-ring ${
                  parity === opt
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-300"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                {opt === "odd" ? "Odd Pages (1, 3, 5...)" : "Even Pages (2, 4, 6...)"}
              </button>
            ))}
          </div>

          <Button size="lg" disabled={state === "processing"} onClick={handleExtract}>
            <SplitSquareHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Extract {parity === "odd" ? "Odd" : "Even"} Pages</span>
          </Button>
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={resetAll} />}
    </div>
  );
}

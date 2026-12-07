"use client";

import React, { useState } from "react";
import { Layers, Plus } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { getPdfPageCount, mergePdfs } from "@/lib/pdf/pdf-ops-org";
import { stripPdfExtension } from "@/lib/utils/format";

export function MergePdfTool() {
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

  const [pageCounts, setPageCounts] = useState<Record<string, number>>({});

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const nextFiles = [...files, ...entries];
    setFiles(nextFiles);
    setState("selected");

    const counts: Record<string, number> = { ...pageCounts };
    for (const entry of entries) {
      try {
        const buf = new Uint8Array(await entry.file.arrayBuffer());
        counts[entry.id] = await getPdfPageCount(buf);
      } catch {
        // Ignore count preview error; merge will report clearly
      }
    }
    setPageCounts(counts);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const next = [...files];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setFiles(next);
  };

  const handleRemove = (id: string) => {
    const next = files.filter((f) => f.id !== id);
    setFiles(next);
    if (next.length === 0) setState("idle");
  };

  const handleMerge = () => {
    void runProcessor("Merging PDF documents...", async (reportProgress) => {
      const buffers = await Promise.all(
        files.map(async (f) => new Uint8Array(await f.file.arrayBuffer()))
      );
      const result = await mergePdfs(buffers, (pct) => reportProgress(pct));
      const blob = new Blob([result.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      const firstBase = stripPdfExtension(files[0].file.name);
      return {
        blob,
        filename: `${firstBase}-merged.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        pageCount: result.pageCount,
        summary: `Combined ${files.length} PDFs`,
        previewUrl: URL.createObjectURL(blob),
      };
    });
  };

  return (
    <div className="space-y-6">
      <FileUpload
        multiple
        label={files.length > 0 ? "Add more PDF files to merge" : "Drop 2 or more PDF files here"}
        onFilesSelected={(e) => void handleFilesSelected(e)}
        onValidationError={setValidationError}
      />

      {files.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Merge Order ({files.length} {files.length === 1 ? "file" : "files"})
            </h2>
            <Button variant="ghost" size="sm" onClick={resetAll}>
              Clear all
            </Button>
          </div>

          <FileList
            files={files}
            pageCounts={pageCounts}
            onRemove={handleRemove}
            onMove={handleMove}
          />

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              size="lg"
              disabled={files.length < 2 || state === "processing"}
              onClick={handleMerge}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Merge {files.length} PDFs</span>
            </Button>
            {files.length === 1 && (
              <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                <Plus className="h-3.5 w-3.5" /> Add at least one more PDF to merge.
              </span>
            )}
          </div>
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

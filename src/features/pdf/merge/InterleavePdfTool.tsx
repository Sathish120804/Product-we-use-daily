"use client";

import React, { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { getPdfPageCount, interleaveFrontAndBackPdfs } from "@/lib/pdf/pdf-ops-org";
import { stripPdfExtension } from "@/lib/utils/format";

export function InterleavePdfTool() {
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
  const [reverseBack, setReverseBack] = useState(true);

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const next = [...files, ...entries].slice(0, 2);
    setFiles(next);
    setState("selected");
    const counts: Record<string, number> = { ...pageCounts };
    for (const entry of next) {
      if (counts[entry.id] === undefined) {
        try {
          counts[entry.id] = await getPdfPageCount(new Uint8Array(await entry.file.arrayBuffer()));
        } catch {
          // Ignore preview error
        }
      }
    }
    setPageCounts(counts);
  };

  const handleInterleave = () => {
    void runProcessor("Interleaving front and back pages...", async () => {
      if (files.length !== 2) {
        throw new Error("Please select both a Front Pages PDF and a Back Pages PDF.");
      }
      const frontBytes = new Uint8Array(await files[0].file.arrayBuffer());
      const backBytes = new Uint8Array(await files[1].file.arrayBuffer());
      const res = await interleaveFrontAndBackPdfs(frontBytes, backBytes, reverseBack);
      const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      return {
        blob,
        filename: `${stripPdfExtension(files[0].file.name)}-interleaved.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        pageCount: res.pageCount,
        summary: reverseBack ? "Interleaved (back stack reversed)" : "Interleaved (in order)",
        previewUrl: URL.createObjectURL(blob),
      };
    });
  };

  return (
    <div className="space-y-6">
      <FileUpload
        multiple
        maxFiles={2}
        label="Upload Front Pages PDF first, then Back Pages PDF (2 files)"
        onFilesSelected={(e) => void handleFilesSelected(e)}
        onValidationError={setValidationError}
      />

      {files.length > 0 && (
        <div className="space-y-4">
          <FileList
            files={files}
            pageCounts={pageCounts}
            onRemove={(id) => {
              const next = files.filter((f) => f.id !== id);
              setFiles(next);
              if (next.length === 0) setState("idle");
            }}
            onMove={(idx, dir) => {
              const next = [...files];
              const t = idx + dir;
              if (t >= 0 && t < next.length) {
                [next[idx], next[t]] = [next[t], next[idx]];
                setFiles(next);
              }
            }}
          />

          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={reverseBack}
              onChange={(e) => setReverseBack(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Reverse the Back Pages PDF (standard for single-sided duplex feed scanners)</span>
          </label>

          <Button
            size="lg"
            disabled={files.length !== 2 || state === "processing"}
            onClick={handleInterleave}
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span>Merge Front &amp; Back Scans</span>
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

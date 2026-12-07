"use client";

import React, { useState } from "react";
import { FileText } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { extractTextByPage } from "@/lib/pdf/pdfjs-client";
import { stripPdfExtension } from "@/lib/utils/format";

export function PdfToTextTool() {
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

  const [includePageMarkers, setIncludePageMarkers] = useState(true);

  const handleExtract = () => {
    if (!files[0]) return;
    const file = files[0].file;
    void runProcessor("Extracting text from PDF pages...", async (reportProgress) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const pages = await extractTextByPage(bytes, (pct) => reportProgress(pct));
      const fullText = pages
        .map((p) =>
          includePageMarkers
            ? `=== Page ${p.pageNumber} ===\n${p.text}`
            : p.text
        )
        .join("\n\n")
        .trim();

      const totalWords = pages.reduce((acc, p) => acc + p.wordCount, 0);
      const blob = new Blob([fullText], { type: "text/plain;charset=utf-8" });

      return {
        blob,
        filename: `${stripPdfExtension(file.name)}.txt`,
        mimeType: "text/plain",
        sizeBytes: blob.size,
        pageCount: pages.length,
        textContent: fullText,
        summary: `${totalWords.toLocaleString()} words extracted across ${pages.length} pages`,
      };
    });
  };

  return (
    <div className="space-y-6">
      <FileUpload
        onFilesSelected={(entries: ValidatedFileEntry[]) => {
          setFiles([entries[0]]);
          setState("selected");
        }}
        onValidationError={setValidationError}
      />

      {files.length > 0 && (
        <div className="space-y-4">
          <FileList files={files} onRemove={resetAll} />

          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includePageMarkers}
              onChange={(e) => setIncludePageMarkers(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            <span>Include page dividers (=== Page N ===)</span>
          </label>

          <Button size="lg" disabled={state === "processing"} onClick={handleExtract}>
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Extract Text</span>
          </Button>
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={resetAll} />}
    </div>
  );
}

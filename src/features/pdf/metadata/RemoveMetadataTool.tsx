"use client";

import React, { useState } from "react";
import { Eraser } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { inspectPdfComplete, removePdfMetadata, type PdfInspectionReport } from "@/lib/pdf/pdf-ops-sec-meta";
import { stripPdfExtension } from "@/lib/utils/format";

export function RemoveMetadataTool() {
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

  const [previewMeta, setPreviewMeta] = useState<PdfInspectionReport["metadata"] | null>(null);
  const [hasXmp, setHasXmp] = useState(false);

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const entry = entries[0];
    setFiles([entry]);
    setState("selected");
    try {
      const bytes = new Uint8Array(await entry.file.arrayBuffer());
      const rep = await inspectPdfComplete(bytes);
      setPreviewMeta(rep.metadata);
      setHasXmp(rep.hasXmpMetadata);
    } catch {
      setPreviewMeta(null);
    }
  };

  const handleScrub = () => {
    if (!files[0]) return;
    const file = files[0].file;
    void runProcessor("Removing Info dictionary and XMP metadata...", async () => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const res = await removePdfMetadata(bytes);
      const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      return {
        blob,
        filename: `${stripPdfExtension(file.name)}-clean-metadata.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        pageCount: res.pageCount,
        summary: "Cleared document Info properties and stripped XMP stream",
        previewUrl: URL.createObjectURL(blob),
      };
    });
  };

  return (
    <div className="space-y-6">
      <FileUpload
        onFilesSelected={(e) => void handleFilesSelected(e)}
        onValidationError={setValidationError}
      />

      {files.length > 0 && (
        <div className="space-y-4">
          <FileList files={files} onRemove={() => { setPreviewMeta(null); resetAll(); }} />

          {previewMeta && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs space-y-1 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="font-semibold text-slate-900 dark:text-white mb-2">
                Metadata currently detected:
              </p>
              <p><strong>Title:</strong> {previewMeta.title || "(none)"}</p>
              <p><strong>Author:</strong> {previewMeta.author || "(none)"}</p>
              <p><strong>Creator / Producer:</strong> {[previewMeta.creator, previewMeta.producer].filter(Boolean).join(" / ") || "(none)"}</p>
              <p><strong>XMP Metadata Stream:</strong> {hasXmp ? "Present (will be deleted)" : "None"}</p>
            </div>
          )}

          <Button size="lg" disabled={state === "processing"} onClick={handleScrub}>
            <Eraser className="h-4 w-4" aria-hidden="true" />
            <span>Scrub All Metadata</span>
          </Button>
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={() => { setPreviewMeta(null); resetAll(); }} />}
    </div>
  );
}

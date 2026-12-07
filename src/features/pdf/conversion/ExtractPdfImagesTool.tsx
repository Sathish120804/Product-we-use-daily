"use client";

import React from "react";
import { ImageDown } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Card";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { extractEmbeddedImagesFromPdf } from "@/lib/pdf/pdfjs-client";
import { stripPdfExtension } from "@/lib/utils/format";

export function ExtractPdfImagesTool() {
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

  const [emptyFound, setEmptyFound] = React.useState(false);

  const handleExtract = () => {
    if (!files[0]) return;
    setEmptyFound(false);
    const file = files[0].file;

    void runProcessor("Scanning PDF pages for embedded images...", async (reportProgress) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const imgs = await extractEmbeddedImagesFromPdf(bytes, (pct) => reportProgress(pct));

      if (imgs.length === 0) {
        setEmptyFound(true);
        throw new Error(
          "No embedded raster images were found in this PDF. (Vector graphics/text are not raster images; use PDF to Images to rasterize full pages.)"
        );
      }

      const base = stripPdfExtension(file.name);
      const additionalFiles = imgs.map((item) => ({
        blob: item.blob,
        filename: item.filename,
        mimeType: "image/png",
        sizeBytes: item.blob.size,
        previewUrl: item.previewUrl,
      }));

      return {
        blob: additionalFiles[0].blob,
        filename: additionalFiles.length === 1 ? additionalFiles[0].filename : `${base}-images.png`,
        mimeType: "image/png",
        sizeBytes: additionalFiles.reduce((acc, f) => acc + f.sizeBytes, 0),
        summary: `Extracted ${imgs.length} embedded ${imgs.length === 1 ? "image" : "images"}`,
        previewUrl: additionalFiles.length === 1 ? additionalFiles[0].previewUrl : undefined,
        additionalFiles: additionalFiles.length > 1 ? additionalFiles : undefined,
      };
    });
  };

  return (
    <div className="space-y-6">
      <FileUpload
        onFilesSelected={(entries: ValidatedFileEntry[]) => {
          setFiles([entries[0]]);
          setEmptyFound(false);
          setState("selected");
        }}
        onValidationError={setValidationError}
      />

      {files.length > 0 && (
        <div className="space-y-4">
          <FileList files={files} onRemove={resetAll} />
          <Button size="lg" disabled={state === "processing"} onClick={handleExtract}>
            <ImageDown className="h-4 w-4" aria-hidden="true" />
            <span>Scan &amp; Extract Embedded Images</span>
          </Button>
        </div>
      )}

      {emptyFound && (
        <Alert variant="info" title="No embedded raster images detected">
          If your PDF contains vector diagrams or text, try <strong>PDF to PNG</strong> to convert
          entire pages into high-resolution images.
        </Alert>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={resetAll} />}
    </div>
  );
}

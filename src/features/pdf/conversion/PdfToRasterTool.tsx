"use client";

import React, { useState } from "react";
import { Camera, Check, Copy, Images } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { parsePageRangeString } from "@/lib/pdf/page-ranges";
import {
  openPdfJsDocument,
  renderPageToImageBlob,
  type RasterImageFormat,
} from "@/lib/pdf/pdfjs-client";
import { stripPdfExtension } from "@/lib/utils/format";

export type RasterMode = "all" | "jpg" | "png" | "webp" | "screenshot";

const FORMAT_MIME: Record<"png" | "jpg" | "webp", { mime: RasterImageFormat; ext: string }> = {
  png: { mime: "image/png", ext: "png" },
  jpg: { mime: "image/jpeg", ext: "jpg" },
  webp: { mime: "image/webp", ext: "webp" },
};

export function PdfToRasterTool({ mode }: { mode: RasterMode }) {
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

  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [format, setFormat] = useState<"png" | "jpg" | "webp">(
    mode === "jpg" ? "jpg" : mode === "webp" ? "webp" : "png"
  );
  const [scale, setScale] = useState<number>(2);
  const [quality, setQuality] = useState<number>(0.9);
  const [pageRange, setPageRange] = useState<string>("");
  const [screenshotPage, setScreenshotPage] = useState<number>(1);
  const [copiedImg, setCopiedImg] = useState(false);

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const entry = entries[0];
    setFiles([entry]);
    setState("selected");
    try {
      const bytes = new Uint8Array(await entry.file.arrayBuffer());
      const doc = await openPdfJsDocument(bytes);
      setTotalPages(doc.numPages);
      setScreenshotPage(1);
      setPageRange(doc.numPages > 1 ? `1-${doc.numPages}` : "1");
      await doc.destroy();
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : "Could not open PDF.");
    }
  };

  const handleConvert = () => {
    if (!files[0]) return;
    const file = files[0].file;
    const activeFmt = mode === "jpg" ? "jpg" : mode === "webp" ? "webp" : mode === "png" ? "png" : format;

    void runProcessor(`Rendering PDF pages to ${activeFmt.toUpperCase()}...`, async (reportProgress) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await openPdfJsDocument(bytes);
      try {
        const count = doc.numPages;
        let targetPages: number[];

        if (mode === "screenshot") {
          const p = Math.min(Math.max(1, screenshotPage), count);
          targetPages = [p];
        } else if (pageRange.trim()) {
          const parsed = parsePageRangeString(pageRange, count);
          if (!parsed.valid) throw new Error(parsed.error);
          targetPages = parsed.pages;
        } else {
          targetPages = Array.from({ length: count }, (_, idx) => idx + 1);
        }

        const { mime, ext } = FORMAT_MIME[activeFmt];
        const base = stripPdfExtension(file.name);
        const rendered: Array<{
          blob: Blob;
          filename: string;
          mimeType: string;
          sizeBytes: number;
          previewUrl: string;
        }> = [];

        for (let i = 0; i < targetPages.length; i++) {
          const pNum = targetPages[i];
          const res = await renderPageToImageBlob(doc, pNum, {
            format: mime,
            quality,
            scale,
          });
          rendered.push({
            blob: res.blob,
            filename:
              mode === "screenshot"
                ? `${base}-screenshot-page-${pNum}.${ext}`
                : `${base}-page-${pNum}.${ext}`,
            mimeType: mime,
            sizeBytes: res.blob.size,
            previewUrl: res.previewUrl,
          });
          reportProgress(Math.round(((i + 1) / targetPages.length) * 100));
        }

        if (rendered.length === 1) {
          return {
            blob: rendered[0].blob,
            filename: rendered[0].filename,
            mimeType: rendered[0].mimeType,
            sizeBytes: rendered[0].sizeBytes,
            previewUrl: rendered[0].previewUrl,
            summary: `Rendered page ${targetPages[0]} at ${scale}x scale`,
          };
        }

        return {
          blob: rendered[0].blob,
          filename: `${base}-${ext}-images.${ext}`,
          mimeType: rendered[0].mimeType,
          sizeBytes: rendered.reduce((acc, r) => acc + r.sizeBytes, 0),
          summary: `Rendered ${rendered.length} ${ext.toUpperCase()} images at ${scale}x scale`,
          additionalFiles: rendered,
        };
      } finally {
        await doc.destroy();
      }
    });
  };

  const handleCopyScreenshot = async () => {
    if (!output?.blob) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ [output.blob.type]: output.blob })]);
      setCopiedImg(true);
      setTimeout(() => setCopiedImg(false), 2000);
    } catch {
      setValidationError("Clipboard image copy is not supported in this browser context.");
    }
  };

  return (
    <div className="space-y-6">
      <FileUpload
        onFilesSelected={(e) => void handleFilesSelected(e)}
        onValidationError={setValidationError}
      />

      {files.length > 0 && (
        <div className="space-y-5">
          <FileList
            files={files}
            pageCounts={totalPages ? { [files[0].id]: totalPages } : undefined}
            onRemove={resetAll}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(mode === "all" || mode === "screenshot") && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Image Format
                </label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as "png" | "jpg" | "webp")}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="png">PNG (Lossless)</option>
                  <option value="jpg">JPG (Smaller file)</option>
                  <option value="webp">WebP (Modern web)</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Resolution Scale
              </label>
              <select
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={1}>1x (72 DPI — Fast)</option>
                <option value={2}>2x (144 DPI — Recommended)</option>
                <option value={3}>3x (216 DPI — High Detail)</option>
              </select>
            </div>

            {(format === "jpg" || format === "webp" || mode === "jpg" || mode === "webp") && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Quality ({Math.round(quality * 100)}%)
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={1}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-indigo-600 mt-2"
                />
              </div>
            )}

            {mode === "screenshot" ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Page to Capture (1–{totalPages ?? 1})
                </label>
                <input
                  type="number"
                  min={1}
                  max={totalPages ?? 1}
                  value={screenshotPage}
                  onChange={(e) => setScreenshotPage(Math.max(1, Number(e.target.value) || 1))}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Page Range
                </label>
                <input
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  placeholder="e.g. 1-5"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" disabled={state === "processing"} onClick={handleConvert}>
              {mode === "screenshot" ? <Camera className="h-4 w-4" /> : <Images className="h-4 w-4" />}
              <span>{mode === "screenshot" ? "Capture Screenshot" : "Convert Pages"}</span>
            </Button>

            {mode === "screenshot" && output && (
              <Button variant="outline" size="lg" onClick={() => void handleCopyScreenshot()}>
                {copiedImg ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                <span>{copiedImg ? "Copied Image" : "Copy Image to Clipboard"}</span>
              </Button>
            )}
          </div>
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={resetAll} />}
    </div>
  );
}

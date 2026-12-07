"use client";

import React, { useState } from "react";
import { BookOpen, Crop, LayoutTemplate, Scaling, SquareDashed } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { parsePageRangeString } from "@/lib/pdf/page-ranges";
import {
  PAPER_SIZES,
  addMarginsToPdf,
  createBookletPdf,
  createNUpPdf,
  cropPdfPages,
  getPdfPageCount,
  resizePdfPages,
} from "@/lib/pdf/pdf-ops-org";
import { stripPdfExtension } from "@/lib/utils/format";

export type PrintLayoutMode = "n-up" | "booklet" | "crop" | "resize" | "margins";

const MM_TO_PT = 72 / 25.4;

export function PrintLayoutTools({ mode }: { mode: PrintLayoutMode }) {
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
  const [targetRange, setTargetRange] = useState("");

  // N-up & Booklet & Resize
  const [pagesPerSheet, setPagesPerSheet] = useState<2 | 4 | 6 | 9>(2);
  const [paperSize, setPaperSize] = useState<keyof typeof PAPER_SIZES | "Custom">("A4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">(
    mode === "n-up" ? "landscape" : "portrait"
  );
  const [drawBorders, setDrawBorders] = useState(true);
  const [customWmm, setCustomWmm] = useState(210);
  const [customHmm, setCustomHmm] = useState(297);
  const [fitMode, setFitMode] = useState<"contain" | "stretch">("contain");

  // Crop & Margins (in mm)
  const [topMm, setTopMm] = useState(10);
  const [rightMm, setRightMm] = useState(10);
  const [bottomMm, setBottomMm] = useState(10);
  const [leftMm, setLeftMm] = useState(10);
  const [cropMediaBox, setCropMediaBox] = useState(false);

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const entry = entries[0];
    setFiles([entry]);
    setState("selected");
    try {
      setPageCount(await getPdfPageCount(new Uint8Array(await entry.file.arrayBuffer())));
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : "Could not read PDF.");
    }
  };

  const handleProcess = () => {
    if (!files[0]) return;
    const file = files[0].file;

    void runProcessor("Processing PDF page layout...", async () => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const total = pageCount ?? (await getPdfPageCount(bytes));
      let targetPages: number[] | undefined;

      if (targetRange.trim() && (mode === "crop" || mode === "resize" || mode === "margins")) {
        const parsed = parsePageRangeString(targetRange, total);
        if (!parsed.valid) throw new Error(parsed.error);
        targetPages = parsed.pages;
      }

      const base = stripPdfExtension(file.name);

      if (mode === "n-up") {
        const preset = paperSize === "Custom" ? "A4" : paperSize;
        const res = await createNUpPdf(bytes, {
          pagesPerSheet,
          paperSize: preset,
          orientation,
          drawBorders,
        });
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-${pagesPerSheet}up.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          summary: `${pagesPerSheet}-up on ${preset} ${orientation}`,
          previewUrl: URL.createObjectURL(blob),
        };
      }

      if (mode === "booklet") {
        const preset = paperSize === "Custom" ? "A4" : paperSize;
        const res = await createBookletPdf(bytes, { paperSize: preset });
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-booklet.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          summary: `Saddle-stitch booklet (${res.pageCount} sides, ${res.paddedBlanks} padded blanks)`,
          previewUrl: URL.createObjectURL(blob),
        };
      }

      if (mode === "crop") {
        const res = await cropPdfPages(
          bytes,
          {
            top: topMm * MM_TO_PT,
            right: rightMm * MM_TO_PT,
            bottom: bottomMm * MM_TO_PT,
            left: leftMm * MM_TO_PT,
          },
          targetPages,
          cropMediaBox
        );
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-cropped.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          previewUrl: URL.createObjectURL(blob),
        };
      }

      if (mode === "resize") {
        let widthPt: number;
        let heightPt: number;
        if (paperSize === "Custom") {
          widthPt = Math.max(36, customWmm * MM_TO_PT);
          heightPt = Math.max(36, customHmm * MM_TO_PT);
        } else {
          const baseDims = PAPER_SIZES[paperSize] || PAPER_SIZES.A4;
          widthPt =
            orientation === "landscape" ? Math.max(...baseDims) : Math.min(...baseDims);
          heightPt =
            orientation === "landscape" ? Math.min(...baseDims) : Math.max(...baseDims);
        }

        const res = await resizePdfPages(bytes, {
          widthPt,
          heightPt,
          fitMode,
          targetPagesOneBased: targetPages,
        });
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-resized-${paperSize.toLowerCase()}.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          previewUrl: URL.createObjectURL(blob),
        };
      }

      // margins
      const res = await addMarginsToPdf(
        bytes,
        {
          top: topMm * MM_TO_PT,
          right: rightMm * MM_TO_PT,
          bottom: bottomMm * MM_TO_PT,
          left: leftMm * MM_TO_PT,
        },
        targetPages
      );
      const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      return {
        blob,
        filename: `${base}-margins.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        pageCount: res.pageCount,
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
        <div className="space-y-5">
          <FileList
            files={files}
            pageCounts={pageCount ? { [files[0].id]: pageCount } : undefined}
            onRemove={resetAll}
          />

          {(mode === "n-up" || mode === "booklet" || mode === "resize") && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {mode === "n-up" && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Pages per Sheet</label>
                  <select
                    value={pagesPerSheet}
                    onChange={(e) => setPagesPerSheet(Number(e.target.value) as 2 | 4 | 6 | 9)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value={2}>2-up (2 pages/sheet)</option>
                    <option value={4}>4-up (4 pages/sheet)</option>
                    <option value={6}>6-up (6 pages/sheet)</option>
                    <option value={9}>9-up (9 pages/sheet)</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1.5">Paper Preset</label>
                <select
                  value={paperSize}
                  onChange={(e) => setPaperSize(e.target.value as typeof paperSize)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="A4">A4 (210 × 297 mm)</option>
                  <option value="A3">A3 (297 × 420 mm)</option>
                  <option value="A5">A5 (148 × 210 mm)</option>
                  <option value="Letter">Letter (8.5 × 11 in)</option>
                  <option value="Legal">Legal (8.5 × 14 in)</option>
                  {mode === "resize" && <option value="Custom">Custom (mm)</option>}
                </select>
              </div>

              {mode !== "booklet" && paperSize !== "Custom" && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Orientation</label>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </div>
              )}

              {mode === "n-up" && (
                <label className="flex items-center gap-2 text-sm pt-6 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={drawBorders}
                    onChange={(e) => setDrawBorders(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  <span>Draw subtle grid borders</span>
                </label>
              )}

              {mode === "resize" && paperSize === "Custom" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Custom Width (mm)</label>
                    <input
                      type="number"
                      min={20}
                      max={2000}
                      value={customWmm}
                      onChange={(e) => setCustomWmm(Number(e.target.value) || 210)}
                      className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Custom Height (mm)</label>
                    <input
                      type="number"
                      min={20}
                      max={2000}
                      value={customHmm}
                      onChange={(e) => setCustomHmm(Number(e.target.value) || 297)}
                      className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                </>
              )}

              {mode === "resize" && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Scaling</label>
                  <select
                    value={fitMode}
                    onChange={(e) => setFitMode(e.target.value as "contain" | "stretch")}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="contain">Fit proportionally (recommended)</option>
                    <option value="stretch">Stretch to fill</option>
                  </select>
                </div>
              )}
            </div>
          )}

          {(mode === "crop" || mode === "margins") && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  ["Top (mm)", topMm, setTopMm],
                  ["Right (mm)", rightMm, setRightMm],
                  ["Bottom (mm)", bottomMm, setBottomMm],
                  ["Left (mm)", leftMm, setLeftMm],
                ].map(([label, val, setter]) => (
                  <div key={String(label)}>
                    <label className="block text-xs font-semibold mb-1.5">{String(label)}</label>
                    <input
                      type="number"
                      min={0}
                      max={250}
                      value={Number(val)}
                      onChange={(e) =>
                        (setter as React.Dispatch<React.SetStateAction<number>>)(
                          Math.max(0, Number(e.target.value) || 0)
                        )
                      }
                      className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                ))}
              </div>
              {mode === "crop" && (
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cropMediaBox}
                    onChange={(e) => setCropMediaBox(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  <span>Also trim MediaBox (recommended for print workflows)</span>
                </label>
              )}
            </div>
          )}

          {(mode === "crop" || mode === "resize" || mode === "margins") && (
            <div className="max-w-sm">
              <label className="block text-xs font-semibold mb-1.5">
                Target Pages (leave blank for all pages)
              </label>
              <input
                type="text"
                value={targetRange}
                onChange={(e) => setTargetRange(e.target.value)}
                placeholder="e.g. 1-3, 5"
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          )}

          <Button size="lg" disabled={state === "processing"} onClick={handleProcess}>
            {mode === "n-up" ? (
              <LayoutTemplate className="h-4 w-4" />
            ) : mode === "booklet" ? (
              <BookOpen className="h-4 w-4" />
            ) : mode === "crop" ? (
              <Crop className="h-4 w-4" />
            ) : mode === "resize" ? (
              <Scaling className="h-4 w-4" />
            ) : (
              <SquareDashed className="h-4 w-4" />
            )}
            <span>Generate PDF</span>
          </Button>
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={resetAll} />}
    </div>
  );
}

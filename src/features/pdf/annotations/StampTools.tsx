"use client";

import React, { useState } from "react";
import { Calendar, ListOrdered, PanelTop, Stamp } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { parsePageRangeString } from "@/lib/pdf/page-ranges";
import { getPdfPageCount } from "@/lib/pdf/pdf-ops-org";
import {
  addBatesNumberingToPdf,
  addDateToPdf,
  addHeaderFooterToPdf,
  addPageNumbersToPdf,
  addWatermarkToPdf,
} from "@/lib/pdf/pdf-ops-sec-meta";
import { stripPdfExtension } from "@/lib/utils/format";

export type StampToolMode = "watermark" | "page-numbers" | "header-footer" | "add-date" | "bates";

export function StampTools({ mode }: { mode: StampToolMode }) {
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
  const [colorHex, setColorHex] = useState("#1e293b");
  const [fontSize, setFontSize] = useState(mode === "watermark" ? 44 : 11);

  // Watermark
  const [wmMode, setWmMode] = useState<"text" | "image">("text");
  const [wmText, setWmText] = useState("CONFIDENTIAL");
  const [wmOpacity, setWmOpacity] = useState(0.25);
  const [wmPosition, setWmPosition] = useState<
    "diagonal" | "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right"
  >("diagonal");
  const [wmImg, setWmImg] = useState<{ bytes: Uint8Array; type: "png" | "jpg" } | null>(null);

  // Page numbers
  const [pnPosition, setPnPosition] = useState<
    "bottom-center" | "bottom-left" | "bottom-right" | "top-center" | "top-left" | "top-right"
  >("bottom-center");
  const [pnTemplate, setPnTemplate] = useState("Page {page} of {total}");
  const [pnStart, setPnStart] = useState(1);
  const [skipFirst, setSkipFirst] = useState(false);

  // Header & Footer
  const [hLeft, setHLeft] = useState("");
  const [hCenter, setHCenter] = useState("");
  const [hRight, setHRight] = useState("");
  const [fLeft, setFLeft] = useState("");
  const [fCenter, setFCenter] = useState("Page {page} of {total}");
  const [fRight, setFRight] = useState("");

  // Add Date
  const [dateVal, setDateVal] = useState(() => new Date().toISOString().slice(0, 10));
  const [dateFormat, setDateFormat] = useState<"iso" | "us" | "long">("iso");
  const [datePreset, setDatePreset] = useState<"top-left" | "top-right" | "bottom-left" | "bottom-right">("top-right");

  // Bates
  const [batesPrefix, setBatesPrefix] = useState("DOC-");
  const [batesSuffix, setBatesSuffix] = useState("");
  const [batesStart, setBatesStart] = useState(1);
  const [batesDigits, setBatesDigits] = useState(6);
  const [batesPos, setBatesPos] = useState<"bottom-right" | "bottom-left" | "bottom-center" | "top-right" | "top-left">("bottom-right");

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

  const formatChosenDate = () => {
    const parsed = new Date(`${dateVal}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateVal;
    if (dateFormat === "us") {
      return `${parsed.getMonth() + 1}/${parsed.getDate()}/${parsed.getFullYear()}`;
    }
    if (dateFormat === "long") {
      return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }
    return dateVal;
  };

  const handleApply = () => {
    if (!files[0]) return;
    const file = files[0].file;

    void runProcessor("Updating PDF pages...", async () => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const total = pageCount ?? (await getPdfPageCount(bytes));
      let targetPages: number[] | undefined;

      if (targetRange.trim()) {
        const parsed = parsePageRangeString(targetRange, total);
        if (!parsed.valid) throw new Error(parsed.error);
        targetPages = parsed.pages;
      }

      const base = stripPdfExtension(file.name);

      if (mode === "watermark") {
        if (wmMode === "image" && !wmImg) {
          throw new Error("Please select a PNG or JPG image for the watermark.");
        }
        const res = await addWatermarkToPdf(bytes, {
          mode: wmMode,
          text: wmText,
          fontSize,
          colorHex,
          opacity: wmOpacity,
          position: wmPosition,
          imageBytes: wmImg?.bytes,
          imageType: wmImg?.type,
          targetPagesOneBased: targetPages,
        });
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-watermarked.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          previewUrl: URL.createObjectURL(blob),
        };
      }

      if (mode === "page-numbers") {
        const res = await addPageNumbersToPdf(bytes, {
          position: pnPosition,
          template: pnTemplate,
          startNumber: pnStart,
          skipFirstPage: skipFirst,
          fontSize,
          colorHex,
        });
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-numbered.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          previewUrl: URL.createObjectURL(blob),
        };
      }

      if (mode === "header-footer") {
        const res = await addHeaderFooterToPdf(bytes, {
          headerLeft: hLeft,
          headerCenter: hCenter,
          headerRight: hRight,
          footerLeft: fLeft,
          footerCenter: fCenter,
          footerRight: fRight,
          fontSize,
          colorHex,
          skipFirstPage: skipFirst,
        });
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-header-footer.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          previewUrl: URL.createObjectURL(blob),
        };
      }

      if (mode === "add-date") {
        const dateText = formatChosenDate();
        const res = await addDateToPdf(bytes, {
          dateText,
          fontSize,
          colorHex,
          placementMode: "preset",
          preset: datePreset,
          targetPagesOneBased: targetPages,
        });
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-dated.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          summary: `Stamped "${dateText}"`,
          previewUrl: URL.createObjectURL(blob),
        };
      }

      const res = await addBatesNumberingToPdf(bytes, {
        prefix: batesPrefix,
        suffix: batesSuffix,
        startNumber: batesStart,
        digits: batesDigits,
        position: batesPos,
        fontSize,
        colorHex,
      });
      const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      return {
        blob,
        filename: `${base}-bates.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        pageCount: res.pageCount,
        summary: `Stamped through ${res.lastBates}`,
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

          {mode === "watermark" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Watermark Type</label>
                <select
                  value={wmMode}
                  onChange={(e) => setWmMode(e.target.value as "text" | "image")}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="text">Text Watermark</option>
                  <option value="image">Image Logo Watermark</option>
                </select>
              </div>
              {wmMode === "text" ? (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Watermark Text</label>
                  <input
                    type="text"
                    value={wmText}
                    onChange={(e) => setWmText(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Upload PNG/JPG Image</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const isJpg = /jpe?g$/i.test(f.name) || f.type === "image/jpeg";
                      setWmImg({ bytes: new Uint8Array(await f.arrayBuffer()), type: isJpg ? "jpg" : "png" });
                    }}
                    className="block w-full text-xs pt-2"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold mb-1.5">Position</label>
                <select
                  value={wmPosition}
                  onChange={(e) => setWmPosition(e.target.value as typeof wmPosition)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="diagonal">Diagonal Center</option>
                  <option value="center">Horizontal Center</option>
                  <option value="top-left">Top Left</option>
                  <option value="top-right">Top Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="bottom-right">Bottom Right</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Opacity ({Math.round(wmOpacity * 100)}%)
                </label>
                <input
                  type="range"
                  min={0.05}
                  max={0.9}
                  step={0.05}
                  value={wmOpacity}
                  onChange={(e) => setWmOpacity(Number(e.target.value))}
                  className="w-full accent-indigo-600 mt-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Pages (blank = all)</label>
                <input
                  type="text"
                  value={targetRange}
                  onChange={(e) => setTargetRange(e.target.value)}
                  placeholder="e.g. 1-3, 5"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
          )}

          {mode === "page-numbers" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Position</label>
                <select
                  value={pnPosition}
                  onChange={(e) => setPnPosition(e.target.value as typeof pnPosition)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="bottom-center">Bottom Center</option>
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="top-center">Top Center</option>
                  <option value="top-right">Top Right</option>
                  <option value="top-left">Top Left</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Format Template</label>
                <input
                  type="text"
                  value={pnTemplate}
                  onChange={(e) => setPnTemplate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Starting Number</label>
                <input
                  type="number"
                  min={1}
                  value={pnStart}
                  onChange={(e) => setPnStart(Math.max(1, Number(e.target.value) || 1))}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <label className="flex items-center gap-2 text-sm pt-6 cursor-pointer">
                <input
                  type="checkbox"
                  checked={skipFirst}
                  onChange={(e) => setSkipFirst(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <span>Skip first (cover) page</span>
              </label>
            </div>
          )}

          {mode === "header-footer" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={hLeft}
                  onChange={(e) => setHLeft(e.target.value)}
                  placeholder="Header Left"
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={hCenter}
                  onChange={(e) => setHCenter(e.target.value)}
                  placeholder="Header Center"
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={hRight}
                  onChange={(e) => setHRight(e.target.value)}
                  placeholder="Header Right"
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={fLeft}
                  onChange={(e) => setFLeft(e.target.value)}
                  placeholder="Footer Left"
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={fCenter}
                  onChange={(e) => setFCenter(e.target.value)}
                  placeholder="Footer Center (e.g. Page {page} of {total})"
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={fRight}
                  onChange={(e) => setFRight(e.target.value)}
                  placeholder="Footer Right"
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={skipFirst}
                  onChange={(e) => setSkipFirst(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <span>Skip first page (tokens supported: {"{page}"}, {"{total}"})</span>
              </label>
            </div>
          )}

          {mode === "add-date" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Date</label>
                <input
                  type="date"
                  value={dateVal}
                  onChange={(e) => setDateVal(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Format</label>
                <select
                  value={dateFormat}
                  onChange={(e) => setDateFormat(e.target.value as typeof dateFormat)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="iso">YYYY-MM-DD</option>
                  <option value="us">M/D/YYYY</option>
                  <option value="long">Month Day, Year</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Placement</label>
                <select
                  value={datePreset}
                  onChange={(e) => setDatePreset(e.target.value as typeof datePreset)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="top-right">Top Right</option>
                  <option value="top-left">Top Left</option>
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Pages (blank = all)</label>
                <input
                  type="text"
                  value={targetRange}
                  onChange={(e) => setTargetRange(e.target.value)}
                  placeholder="e.g. 1 or 1-3"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
          )}

          {mode === "bates" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Prefix</label>
                <input
                  type="text"
                  value={batesPrefix}
                  onChange={(e) => setBatesPrefix(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Start Number</label>
                <input
                  type="number"
                  min={1}
                  value={batesStart}
                  onChange={(e) => setBatesStart(Math.max(1, Number(e.target.value) || 1))}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Digit Padding</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={batesDigits}
                  onChange={(e) => setBatesDigits(Math.min(10, Math.max(1, Number(e.target.value) || 6)))}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Suffix</label>
                <input
                  type="text"
                  value={batesSuffix}
                  onChange={(e) => setBatesSuffix(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Position</label>
                <select
                  value={batesPos}
                  onChange={(e) => setBatesPos(e.target.value as typeof batesPos)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="bottom-center">Bottom Center</option>
                  <option value="top-right">Top Right</option>
                  <option value="top-left">Top Left</option>
                </select>
              </div>
            </div>
          )}

          {/* Shared Font Size & Color Row */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold">Font Size:</span>
              <input
                type="number"
                min={6}
                max={96}
                value={fontSize}
                onChange={(e) => setFontSize(Math.min(96, Math.max(6, Number(e.target.value) || 11)))}
                className="h-9 w-20 rounded-lg border border-slate-200 px-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold">Color:</span>
              <input
                type="color"
                value={colorHex}
                onChange={(e) => setColorHex(e.target.value)}
                className="h-9 w-12 rounded border border-slate-200 cursor-pointer"
              />
            </div>
          </div>

          <Button size="lg" disabled={state === "processing"} onClick={handleApply}>
            {mode === "watermark" ? (
              <Stamp className="h-4 w-4" />
            ) : mode === "page-numbers" ? (
              <ListOrdered className="h-4 w-4" />
            ) : mode === "header-footer" ? (
              <PanelTop className="h-4 w-4" />
            ) : mode === "add-date" ? (
              <Calendar className="h-4 w-4" />
            ) : (
              <Stamp className="h-4 w-4" />
            )}
            <span>Apply &amp; Generate PDF</span>
          </Button>
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={resetAll} />}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  CopyPlus,
  FileOutput,
  FileX2,
  Grid,
  Plus,
  RotateCcw,
  RotateCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { parsePageRangeString } from "@/lib/pdf/page-ranges";
import { detectBlankPagesClient, renderPdfThumbnails } from "@/lib/pdf/pdfjs-client";
import {
  deletePagesFromPdf,
  duplicatePdfPages,
  extractPagesFromPdf,
  organizePdfPages,
  reorderPdfPages,
  reversePdfPages,
  rotatePdfPages,
} from "@/lib/pdf/pdf-ops-org";
import { stripPdfExtension } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export type PageGridMode =
  | "extract"
  | "delete"
  | "reorder"
  | "rotate"
  | "duplicate"
  | "reverse"
  | "organizer"
  | "delete-blank";

interface PageCardItem {
  uid: string;
  originalPageNumber: number | null; // null = inserted blank page
  thumbUrl: string | null;
  rotateDelta: number;
  selected: boolean;
  copies: number;
  isLikelyBlank?: boolean;
}

export function PageGridTool({ mode }: { mode: PageGridMode }) {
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

  const [cards, setCards] = useState<PageCardItem[]>([]);
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [rangeInput, setRangeInput] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [blankThreshold, setBlankThreshold] = useState(0.004);
  const [dupMode, setDupMode] = useState<"adjacent" | "append">("adjacent");

  const handleReset = () => {
    setCards([]);
    setRangeInput("");
    resetAll();
  };

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const entry = entries[0];
    setFiles([entry]);
    setState("selected");
    setLoadingThumbs(true);

    try {
      const bytes = new Uint8Array(await entry.file.arrayBuffer());
      const thumbs = await renderPdfThumbnails(bytes, { scale: 0.35 });
      let blankMap = new Map<number, boolean>();

      if (mode === "delete-blank") {
        const blankResults = await detectBlankPagesClient(bytes, blankThreshold);
        blankMap = new Map(blankResults.map((b) => [b.pageNumber, b.isLikelyBlank]));
      }

      const initialCards: PageCardItem[] = thumbs.map((t) => ({
        uid: `p-${t.pageNumber}`,
        originalPageNumber: t.pageNumber,
        thumbUrl: t.dataUrl,
        rotateDelta: 0,
        selected: mode === "delete-blank" ? Boolean(blankMap.get(t.pageNumber)) : false,
        copies: 1,
        isLikelyBlank: blankMap.get(t.pageNumber),
      }));

      setCards(mode === "reverse" ? [...initialCards].reverse() : initialCards);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : "Failed to render PDF pages.");
    } finally {
      setLoadingThumbs(false);
    }
  };

  const rescanBlankPages = async (threshold: number) => {
    setBlankThreshold(threshold);
    if (!files[0]) return;
    setLoadingThumbs(true);
    try {
      const bytes = new Uint8Array(await files[0].file.arrayBuffer());
      const blankResults = await detectBlankPagesClient(bytes, threshold);
      const blankMap = new Map(blankResults.map((b) => [b.pageNumber, b.isLikelyBlank]));
      setCards((prev) =>
        prev.map((c) => {
          const isBlank = c.originalPageNumber ? Boolean(blankMap.get(c.originalPageNumber)) : false;
          return { ...c, isLikelyBlank: isBlank, selected: isBlank };
        })
      );
    } finally {
      setLoadingThumbs(false);
    }
  };

  const moveCard = (from: number, to: number) => {
    if (to < 0 || to >= cards.length || from === to) return;
    const next = [...cards];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setCards(next);
  };

  const toggleSelect = (uid: string) => {
    setCards((prev) => prev.map((c) => (c.uid === uid ? { ...c, selected: !c.selected } : c)));
  };

  const applyRangeToSelection = () => {
    const total = cards.length;
    const parsed = parsePageRangeString(rangeInput, total);
    if (!parsed.valid) {
      setValidationError(parsed.error || "Invalid page range.");
      return;
    }
    const set = new Set(parsed.pages);
    setCards((prev) =>
      prev.map((c, idx) => ({
        ...c,
        selected: set.has(c.originalPageNumber ?? idx + 1),
      }))
    );
  };

  const rotateCard = (uid: string, delta: number) => {
    setCards((prev) =>
      prev.map((c) => (c.uid === uid ? { ...c, rotateDelta: (c.rotateDelta + delta + 360) % 360 } : c))
    );
  };

  const rotateAll = (delta: number) => {
    setCards((prev) =>
      prev.map((c) => ({ ...c, rotateDelta: (c.rotateDelta + delta + 360) % 360 }))
    );
  };

  const insertBlankAfter = (index: number) => {
    const blank: PageCardItem = {
      uid: `blank-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      originalPageNumber: null,
      thumbUrl: null,
      rotateDelta: 0,
      selected: false,
      copies: 1,
    };
    const next = [...cards];
    next.splice(index + 1, 0, blank);
    setCards(next);
  };

  const removeCard = (uid: string) => {
    if (cards.length <= 1) return;
    setCards((prev) => prev.filter((c) => c.uid !== uid));
  };

  const handleProcess = () => {
    if (!files[0]) return;
    const originalFile = files[0].file;

    void runProcessor("Applying page operations...", async () => {
      const bytes = new Uint8Array(await originalFile.arrayBuffer());
      const base = stripPdfExtension(originalFile.name);
      let outBytes: Uint8Array;
      let outPages: number;
      let suffix: string = mode;

      if (mode === "extract") {
        const selectedPages = cards
          .filter((c) => c.selected && c.originalPageNumber !== null)
          .map((c) => c.originalPageNumber as number);
        if (selectedPages.length === 0) {
          throw new Error("Select at least one page to extract.");
        }
        const res = await extractPagesFromPdf(bytes, selectedPages);
        outBytes = res.bytes;
        outPages = res.pageCount;
        suffix = "extracted";
      } else if (mode === "delete" || mode === "delete-blank") {
        const toDelete = cards
          .filter((c) => c.selected && c.originalPageNumber !== null)
          .map((c) => c.originalPageNumber as number);
        if (toDelete.length === 0) {
          throw new Error("Select at least one page to remove.");
        }
        const res = await deletePagesFromPdf(bytes, toDelete);
        outBytes = res.bytes;
        outPages = res.pageCount;
        suffix = "cleaned";
      } else if (mode === "reorder") {
        const order = cards
          .map((c) => c.originalPageNumber)
          .filter((n): n is number => n !== null);
        const res = await reorderPdfPages(bytes, order);
        outBytes = res.bytes;
        outPages = res.pageCount;
        suffix = "reordered";
      } else if (mode === "rotate") {
        const rotMap: Record<number, number> = {};
        for (const c of cards) {
          if (c.originalPageNumber !== null && c.rotateDelta !== 0) {
            rotMap[c.originalPageNumber - 1] = c.rotateDelta;
          }
        }
        const res = await rotatePdfPages(bytes, rotMap);
        outBytes = res.bytes;
        outPages = res.pageCount;
        suffix = "rotated";
      } else if (mode === "duplicate") {
        const copyMap: Record<number, number> = {};
        for (const c of cards) {
          if (c.originalPageNumber !== null) copyMap[c.originalPageNumber] = c.copies;
        }
        const res = await duplicatePdfPages(bytes, copyMap, dupMode);
        outBytes = res.bytes;
        outPages = res.pageCount;
        suffix = "duplicated";
      } else if (mode === "reverse") {
        const res = await reversePdfPages(bytes);
        outBytes = res.bytes;
        outPages = res.pageCount;
        suffix = "reversed";
      } else {
        const actions = cards.map((c) =>
          c.originalPageNumber === null
            ? { blank: true }
            : { sourcePageIndex: c.originalPageNumber - 1, rotateDelta: c.rotateDelta }
        );
        const res = await organizePdfPages(bytes, actions);
        outBytes = res.bytes;
        outPages = res.pageCount;
        suffix = "organized";
      }

      const blob = new Blob([outBytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      return {
        blob,
        filename: `${base}-${suffix}.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        pageCount: outPages,
        summary: `${outPages} pages in output PDF`,
        previewUrl: URL.createObjectURL(blob),
      };
    });
  };

  const actionMeta: Record<PageGridMode, { label: string; icon: React.ReactNode }> = {
    extract: { label: "Extract Selected Pages", icon: <FileOutput className="h-4 w-4" /> },
    delete: { label: "Delete Selected Pages", icon: <Trash2 className="h-4 w-4" /> },
    "delete-blank": { label: "Remove Marked Pages", icon: <FileX2 className="h-4 w-4" /> },
    reorder: { label: "Save Reordered PDF", icon: <Grid className="h-4 w-4" /> },
    rotate: { label: "Save Rotated PDF", icon: <RotateCw className="h-4 w-4" /> },
    duplicate: { label: "Duplicate & Export PDF", icon: <CopyPlus className="h-4 w-4" /> },
    reverse: { label: "Save Reversed PDF", icon: <ArrowDownUp className="h-4 w-4" /> },
    organizer: { label: "Export Organized PDF", icon: <Grid className="h-4 w-4" /> },
  };

  const isSelectionMode = mode === "extract" || mode === "delete" || mode === "delete-blank";
  const isReorderable = mode === "reorder" || mode === "organizer";
  const isRotatable = mode === "rotate" || mode === "organizer";
  const isOrganizer = mode === "organizer";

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
            pageCounts={cards.length > 0 ? { [files[0].id]: cards.length } : undefined}
            onRemove={handleReset}
          />

          {/* Mode-specific top toolbar */}
          {cards.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              {isSelectionMode && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={rangeInput}
                    onChange={(e) => setRangeInput(e.target.value)}
                    placeholder="e.g. 1-3, 5"
                    aria-label="Page range"
                    className="h-9 w-40 rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                  <Button variant="outline" size="sm" onClick={applyRangeToSelection}>
                    <CheckSquare className="h-3.5 w-3.5" />
                    <span>Select Range</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCards((p) => p.map((c) => ({ ...c, selected: false })))}
                  >
                    Clear Selection
                  </Button>
                </div>
              )}

              {mode === "delete-blank" && (
                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Blank sensitivity:
                  </label>
                  <select
                    value={blankThreshold}
                    onChange={(e) => void rescanBlankPages(Number(e.target.value))}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value={0.001}>Strict (pure white)</option>
                    <option value={0.004}>Balanced (default)</option>
                    <option value={0.015}>Aggressive (faint marks)</option>
                  </select>
                  <span className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="h-3.5 w-3.5" />
                    {cards.filter((c) => c.selected).length} flagged
                  </span>
                </div>
              )}

              {isRotatable && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => rotateAll(-90)}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Rotate All Left</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => rotateAll(90)}>
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>Rotate All Right</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => rotateAll(180)}>
                    <span>Rotate All 180°</span>
                  </Button>
                </div>
              )}

              {mode === "duplicate" && (
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Placement:</span>
                  <select
                    value={dupMode}
                    onChange={(e) => setDupMode(e.target.value as "adjacent" | "append")}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="adjacent">Keep copies adjacent</option>
                    <option value="append">Append extra copies at end</option>
                  </select>
                </div>
              )}

              {mode === "reverse" && (
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <ArrowDownUp className="h-4 w-4 text-indigo-600" />
                  <span>Preview shows your document in reversed page order ({cards.length} pages).</span>
                </div>
              )}

              <Button size="md" disabled={state === "processing" || loadingThumbs} onClick={handleProcess}>
                {actionMeta[mode].icon}
                <span>{actionMeta[mode].label}</span>
              </Button>
            </div>
          )}

          {loadingThumbs && (
            <p className="text-sm text-indigo-600 dark:text-indigo-400">
              Rendering page thumbnails locally...
            </p>
          )}

          {/* Thumbnail Grid */}
          {cards.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {cards.map((card, idx) => (
                <div
                  key={card.uid}
                  draggable={isReorderable}
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => {
                    if (isReorderable) e.preventDefault();
                  }}
                  onDrop={() => {
                    if (isReorderable && dragIndex !== null) {
                      moveCard(dragIndex, idx);
                      setDragIndex(null);
                    }
                  }}
                  onClick={() => {
                    if (isSelectionMode) toggleSelect(card.uid);
                  }}
                  className={cn(
                    "group relative flex flex-col justify-between rounded-xl border bg-white p-2.5 transition-all dark:bg-slate-900",
                    isSelectionMode && "cursor-pointer",
                    card.selected
                      ? mode === "extract"
                        ? "border-indigo-600 ring-2 ring-indigo-500/30"
                        : "border-red-500 ring-2 ring-red-500/30 bg-red-50/40 dark:bg-red-950/20"
                      : "border-slate-200 dark:border-slate-700"
                  )}
                >
                  <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-950">
                    {card.thumbUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={card.thumbUrl}
                        alt={`Page ${card.originalPageNumber ?? "Blank"}`}
                        style={{ transform: `rotate(${card.rotateDelta}deg)` }}
                        className="max-h-full max-w-full object-contain transition-transform"
                      />
                    ) : (
                      <span className="text-xs font-medium text-slate-400">Blank Page</span>
                    )}

                    {card.isLikelyBlank && (
                      <span className="absolute top-1.5 left-1.5 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        Blank?
                      </span>
                    )}

                    {isSelectionMode && (
                      <span
                        className={cn(
                          "absolute top-1.5 right-1.5 rounded-md px-2 py-0.5 text-[10px] font-bold text-white",
                          card.selected
                            ? mode === "extract"
                              ? "bg-indigo-600"
                              : "bg-red-600"
                            : "bg-slate-700/60"
                        )}
                      >
                        {card.selected ? (mode === "extract" ? "Keep" : "Remove") : "Click"}
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-1 text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {card.originalPageNumber ? `Page ${card.originalPageNumber}` : "Blank"}
                    </span>

                    {isRotatable && card.originalPageNumber !== null && (
                      <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => rotateCard(card.uid, -90)}
                          aria-label="Rotate left 90"
                          className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => rotateCard(card.uid, 90)}
                          aria-label="Rotate right 90"
                          className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    {mode === "duplicate" && (
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={card.copies}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          const val = Math.min(50, Math.max(1, Number(e.target.value) || 1));
                          setCards((prev) =>
                            prev.map((c) => (c.uid === card.uid ? { ...c, copies: val } : c))
                          );
                        }}
                        aria-label={`Copies of page ${card.originalPageNumber}`}
                        className="h-7 w-14 rounded border border-slate-200 bg-white px-1.5 text-center text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                    )}
                  </div>

                  {isReorderable && (
                    <div
                      className="mt-1.5 flex items-center justify-between gap-1 border-t border-slate-100 pt-1.5 dark:border-slate-800"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveCard(idx, idx - 1)}
                        aria-label="Move earlier"
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      {isOrganizer && (
                        <>
                          <button
                            type="button"
                            onClick={() => insertBlankAfter(idx)}
                            title="Insert blank page after"
                            className="rounded p-1 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={cards.length <= 1}
                            onClick={() => removeCard(card.uid)}
                            title="Remove page"
                            className="rounded p-1 text-red-600 hover:bg-red-50 disabled:opacity-30 dark:hover:bg-red-950 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={idx === cards.length - 1}
                        onClick={() => moveCard(idx, idx + 1)}
                        aria-label="Move later"
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={handleReset} />}
    </div>
  );
}

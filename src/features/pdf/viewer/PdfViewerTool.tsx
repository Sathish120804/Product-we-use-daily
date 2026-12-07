"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { Alert } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { triggerBlobDownload } from "@/lib/downloads/download";
import { formatFriendlyPdfError } from "@/lib/file-validation/pdf-validation";
import {
  extractTextByPage,
  openPdfJsDocument,
  renderPageToCanvas,
} from "@/lib/pdf/pdfjs-client";
import { formatBytes } from "@/lib/utils/format";

export function PdfViewerTool({ presentationMode = false }: { presentationMode?: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(presentationMode ? 1.4 : 1.25);
  const [error, setError] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMatches, setSearchMatches] = useState<number[]>([]);
  const [pageTextMap, setPageTextMap] = useState<Record<number, string>>({});

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const cleanupDoc = useCallback(async () => {
    if (pdfDoc) {
      try {
        await pdfDoc.destroy();
      } catch {
        // Ignore cleanup errors
      }
    }
  }, [pdfDoc]);

  useEffect(() => {
    return () => {
      void cleanupDoc();
    };
  }, [cleanupDoc]);

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const selected = entries[0].file;
    await cleanupDoc();
    setError("");
    setSearchMatches([]);
    setSearchQuery("");
    setPageTextMap({});

    try {
      const bytes = new Uint8Array(await selected.arrayBuffer());
      const doc = await openPdfJsDocument(bytes);
      setFile(selected);
      setPdfDoc(doc);
      setNumPages(doc.numPages);
      setPageNum(1);

      if (!presentationMode) {
        // Index text for instant search
        extractTextByPage(bytes)
          .then((pages) => {
            const map: Record<number, string> = {};
            for (const p of pages) map[p.pageNumber] = p.text;
            setPageTextMap(map);
          })
          .catch(() => {});
      }
    } catch (err) {
      setError(formatFriendlyPdfError(err));
    }
  };

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    void renderPageToCanvas(pdfDoc, pageNum, canvasRef.current, scale).catch((err) => {
      if (!cancelled) setError(formatFriendlyPdfError(err));
    });
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNum, scale]);

  const toggleFullscreen = useCallback(async () => {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      await stageRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!pdfDoc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT") return;
      if (e.key === "ArrowRight" || (presentationMode && e.key === " ")) {
        e.preventDefault();
        setPageNum((p) => Math.min(numPages, p + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setPageNum((p) => Math.max(1, p - 1));
      } else if (e.key.toLowerCase() === "f" && presentationMode) {
        e.preventDefault();
        void toggleFullscreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pdfDoc, numPages, presentationMode, toggleFullscreen]);

  const runTextSearch = (q: string) => {
    setSearchQuery(q);
    const trimmed = q.trim().toLowerCase();
    if (!trimmed) {
      setSearchMatches([]);
      return;
    }
    const matchingPages = Object.entries(pageTextMap)
      .filter(([, text]) => text.toLowerCase().includes(trimmed))
      .map(([p]) => Number(p))
      .sort((a, b) => a - b);
    setSearchMatches(matchingPages);
    if (matchingPages.length > 0 && !matchingPages.includes(pageNum)) {
      setPageNum(matchingPages[0]);
    }
  };

  return (
    <div className="space-y-5">
      {!pdfDoc && (
        <FileUpload
          onFilesSelected={(e) => void handleFilesSelected(e)}
          onValidationError={(msg) => setError(msg)}
        />
      )}

      {error && (
        <Alert variant="error" title="Could not display PDF">
          {error}
        </Alert>
      )}

      {pdfDoc && file && (
        <div
          ref={stageRef}
          className="space-y-4 rounded-2xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-800 dark:bg-slate-950"
        >
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-3.5 py-2.5 shadow-xs dark:bg-slate-900">
            <div className="flex items-center gap-2 min-w-0">
              <span className="truncate max-w-[180px] text-xs font-semibold text-slate-800 dark:text-slate-200">
                {file.name}
              </span>
              <span className="text-[11px] text-slate-500">{formatBytes(file.size)}</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={pageNum <= 1}
                onClick={() => setPageNum((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="px-2 text-xs font-medium tabular-nums">
                {presentationMode ? "Slide" : "Page"} {pageNum} / {numPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={pageNum >= numPages}
                onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

              <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

              <Button
                variant="outline"
                size="sm"
                onClick={() => setScale((s) => Math.max(0.5, +(s - 0.2).toFixed(2)))}
                aria-label="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="w-12 text-center text-xs tabular-nums">{Math.round(scale * 100)}%</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setScale((s) => Math.min(3, +(s + 0.2).toFixed(2)))}
                aria-label="Zoom in"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>

              {!presentationMode && (
                <div className="relative ml-2">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => runTextSearch(e.target.value)}
                    placeholder="Find text..."
                    aria-label="Search text in PDF"
                    className="h-8 w-36 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              )}

              <Button variant="outline" size="sm" onClick={() => void toggleFullscreen()}>
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                <span className="hidden sm:inline">{isFullscreen ? "Exit" : "Fullscreen"}</span>
              </Button>

              <Button variant="outline" size="sm" onClick={() => triggerBlobDownload(file, file.name)}>
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Original</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  void cleanupDoc();
                  setPdfDoc(null);
                  setFile(null);
                }}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {searchQuery.trim() && (
            <div className="flex flex-wrap items-center gap-2 px-2 text-xs text-slate-600 dark:text-slate-300">
              <span>
                Matches found on {searchMatches.length}{" "}
                {searchMatches.length === 1 ? "page" : "pages"}:
              </span>
              {searchMatches.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPageNum(p)}
                  className={`rounded-md px-2 py-0.5 font-medium cursor-pointer ${
                    p === pageNum
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-700"
                  }`}
                >
                  Page {p}
                </button>
              ))}
            </div>
          )}

          {/* Canvas Viewport */}
          <div className="flex justify-center overflow-auto rounded-xl bg-slate-200/70 p-4 dark:bg-slate-950 min-h-[480px]">
            <canvas ref={canvasRef} className="rounded-lg shadow-lg bg-white max-w-full h-auto" />
          </div>
        </div>
      )}
    </div>
  );
}

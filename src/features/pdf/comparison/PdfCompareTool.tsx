"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, GitCompare, RotateCcw } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { Alert } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatFriendlyPdfError } from "@/lib/file-validation/pdf-validation";
import {
  extractTextByPage,
  openPdfJsDocument,
  renderPageToCanvas,
} from "@/lib/pdf/pdfjs-client";

export function PdfCompareTool() {
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [docA, setDocA] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [docB, setDocB] = useState<any>(null);
  const [textA, setTextA] = useState<Record<number, string>>({});
  const [textB, setTextB] = useState<Record<number, string>>({});

  const [pageNum, setPageNum] = useState(1);
  const [tab, setTab] = useState<"side-by-side" | "visual-diff" | "text-diff">("side-by-side");
  const [error, setError] = useState("");
  const [diffPixelPct, setDiffPixelPct] = useState<number | null>(null);

  const canvasARef = useRef<HTMLCanvasElement>(null);
  const canvasBRef = useRef<HTMLCanvasElement>(null);
  const diffCanvasRef = useRef<HTMLCanvasElement>(null);

  const cleanupDocs = useCallback(async () => {
    try {
      await docA?.destroy();
    } catch {}
    try {
      await docB?.destroy();
    } catch {}
  }, [docA, docB]);

  useEffect(() => {
    return () => {
      void cleanupDocs();
    };
  }, [cleanupDocs]);

  const loadSide = async (side: "A" | "B", entries: ValidatedFileEntry[]) => {
    const file = entries[0].file;
    setError("");
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await openPdfJsDocument(bytes);
      const extracted = await extractTextByPage(bytes);
      const map: Record<number, string> = {};
      for (const p of extracted) map[p.pageNumber] = p.text;

      if (side === "A") {
        await docA?.destroy();
        setFileA(file);
        setDocA(doc);
        setTextA(map);
      } else {
        await docB?.destroy();
        setFileB(file);
        setDocB(doc);
        setTextB(map);
      }
      setPageNum(1);
    } catch (err) {
      setError(formatFriendlyPdfError(err));
    }
  };

  useEffect(() => {
    if (!docA || !docB) return;
    let cancelled = false;

    const renderBoth = async () => {
      const cA = canvasARef.current;
      const cB = canvasBRef.current;
      const offA = document.createElement("canvas");
      const offB = document.createElement("canvas");

      if (pageNum <= docA.numPages) {
        await renderPageToCanvas(docA, pageNum, cA || offA, 1.15);
      } else if (cA) {
        cA.width = 400;
        cA.height = 520;
        const ctx = cA.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#f1f5f9";
          ctx.fillRect(0, 0, 400, 520);
        }
      }

      if (pageNum <= docB.numPages) {
        await renderPageToCanvas(docB, pageNum, cB || offB, 1.15);
      } else if (cB) {
        cB.width = 400;
        cB.height = 520;
        const ctx = cB.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#f1f5f9";
          ctx.fillRect(0, 0, 400, 520);
        }
      }

      if (tab === "visual-diff" && diffCanvasRef.current && cA && cB) {
        const w = Math.max(cA.width, cB.width);
        const h = Math.max(cA.height, cB.height);
        const diffCanvas = diffCanvasRef.current;
        diffCanvas.width = w;
        diffCanvas.height = h;
        const dCtx = diffCanvas.getContext("2d");
        const ctxA = cA.getContext("2d");
        const ctxB = cB.getContext("2d");
        if (dCtx && ctxA && ctxB && w > 0 && h > 0) {
          const dataA = ctxA.getImageData(0, 0, Math.min(w, cA.width), Math.min(h, cA.height)).data;
          const dataB = ctxB.getImageData(0, 0, Math.min(w, cB.width), Math.min(h, cB.height)).data;
          const out = dCtx.createImageData(w, h);
          let diffCount = 0;

          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const outIdx = (y * w + x) * 4;
              const inA = x < cA.width && y < cA.height;
              const inB = x < cB.width && y < cB.height;
              const idxA = (y * cA.width + x) * 4;
              const idxB = (y * cB.width + x) * 4;

              const rA = inA ? dataA[idxA] : 255;
              const gA = inA ? dataA[idxA + 1] : 255;
              const bA = inA ? dataA[idxA + 2] : 255;
              const rB = inB ? dataB[idxB] : 255;
              const gB = inB ? dataB[idxB + 1] : 255;
              const bB = inB ? dataB[idxB + 2] : 255;

              const delta = Math.abs(rA - rB) + Math.abs(gA - gB) + Math.abs(bA - bB);
              if (delta > 35) {
                diffCount++;
                out.data[outIdx] = 225;
                out.data[outIdx + 1] = 29;
                out.data[outIdx + 2] = 72;
                out.data[outIdx + 3] = 255;
              } else {
                const gray = Math.round((rB + gB + bB) / 3);
                const faded = Math.min(255, Math.round(gray * 0.4 + 150));
                out.data[outIdx] = faded;
                out.data[outIdx + 1] = faded;
                out.data[outIdx + 2] = faded;
                out.data[outIdx + 3] = 255;
              }
            }
          }

          if (!cancelled) {
            dCtx.putImageData(out, 0, 0);
            setDiffPixelPct(Math.round((diffCount / (w * h)) * 1000) / 10);
          }
        }
      }
    };

    void renderBoth();
    return () => {
      cancelled = true;
    };
  }, [docA, docB, pageNum, tab]);

  const maxPages = Math.max(docA?.numPages || 0, docB?.numPages || 0);
  const linesA = (textA[pageNum] || "").split("\n").filter(Boolean);
  const linesB = (textB[pageNum] || "").split("\n").filter(Boolean);
  const setA = new Set(linesA);
  const setB = new Set(linesB);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Document A (Original) {fileA ? `— ${fileA.name} (${docA?.numPages ?? 0}p)` : ""}
          </p>
          <FileUpload
            label={fileA ? `Loaded: ${fileA.name}` : "Upload Original PDF (Document A)"}
            onFilesSelected={(e) => void loadSide("A", e)}
            onValidationError={(m) => setError(m)}
          />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Document B (Revised) {fileB ? `— ${fileB.name} (${docB?.numPages ?? 0}p)` : ""}
          </p>
          <FileUpload
            label={fileB ? `Loaded: ${fileB.name}` : "Upload Revised PDF (Document B)"}
            onFilesSelected={(e) => void loadSide("B", e)}
            onValidationError={(m) => setError(m)}
          />
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {docA && docB && (
        <div className="space-y-4">
          {docA.numPages !== docB.numPages && (
            <Alert variant="warning">
              Page count differs: Document A has {docA.numPages} pages while Document B has{" "}
              {docB.numPages} pages.
            </Alert>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pageNum <= 1}
                onClick={() => setPageNum((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs font-semibold tabular-nums">
                Page {pageNum} of {maxPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={pageNum >= maxPages}
                onClick={() => setPageNum((p) => Math.min(maxPages, p + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ["side-by-side", "Side-by-Side"],
                  ["visual-diff", "Visual Pixel Diff"],
                  ["text-diff", "Text Diff"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    tab === id
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-700"
                  }`}
                >
                  {label}
                </button>
              ))}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  void cleanupDocs();
                  setDocA(null);
                  setDocB(null);
                  setFileA(null);
                  setFileB(null);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </Button>
            </div>
          </div>

          <div className={tab === "side-by-side" ? "grid grid-cols-1 gap-4 lg:grid-cols-2" : "hidden"}>
            <div className="rounded-xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-800 dark:bg-slate-950">
              <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                Document A — Page {pageNum}
              </p>
              <canvas ref={canvasARef} className="mx-auto max-w-full h-auto rounded shadow bg-white" />
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-800 dark:bg-slate-950">
              <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                Document B — Page {pageNum}
              </p>
              <canvas ref={canvasBRef} className="mx-auto max-w-full h-auto rounded shadow bg-white" />
            </div>
          </div>

          {tab === "visual-diff" && (
            <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 dark:border-slate-800 dark:bg-slate-950 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-rose-600">
                  <GitCompare className="h-4 w-4" />
                  Changed pixels highlighted in crimson
                </span>
                {diffPixelPct !== null && (
                  <span className="font-semibold tabular-nums">{diffPixelPct}% pixel difference</span>
                )}
              </div>
              <canvas ref={diffCanvasRef} className="mx-auto max-w-full h-auto rounded shadow bg-white" />
            </div>
          )}

          {tab === "text-diff" && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Removed / Only in Document A
                </h3>
                <div className="space-y-1 text-xs font-mono">
                  {linesA.length === 0 ? (
                    <p className="text-slate-400">(No selectable text)</p>
                  ) : (
                    linesA.map((line, i) => (
                      <div
                        key={i}
                        className={
                          !setB.has(line)
                            ? "rounded bg-red-50 px-2 py-0.5 text-red-800 dark:bg-red-950/60 dark:text-red-200"
                            : "px-2 py-0.5 text-slate-600 dark:text-slate-400"
                        }
                      >
                        {!setB.has(line) ? `- ${line}` : `  ${line}`}
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Added / Only in Document B
                </h3>
                <div className="space-y-1 text-xs font-mono">
                  {linesB.length === 0 ? (
                    <p className="text-slate-400">(No selectable text)</p>
                  ) : (
                    linesB.map((line, i) => (
                      <div
                        key={i}
                        className={
                          !setA.has(line)
                            ? "rounded bg-emerald-50 px-2 py-0.5 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                            : "px-2 py-0.5 text-slate-600 dark:text-slate-400"
                        }
                      >
                        {!setA.has(line) ? `+ ${line}` : `  ${line}`}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

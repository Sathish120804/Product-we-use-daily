"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldAlert, Trash2, Undo2 } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Alert } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { formatFriendlyPdfError } from "@/lib/file-validation/pdf-validation";
import { redactPdfWithMuPdf, type RedactionBox } from "@/lib/pdf/mupdf-client";
import { openPdfJsDocument, renderPageToCanvas } from "@/lib/pdf/pdfjs-client";
import { stripPdfExtension } from "@/lib/utils/format";

interface NormalizedBox {
  pageIndex: number;
  xRatio: number;
  yRatio: number;
  wRatio: number;
  hRatio: number;
}

export function RedactPdfTool() {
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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagePtSizes, setPagePtSizes] = useState<Array<{ width: number; height: number }>>([]);
  const [boxes, setBoxes] = useState<NormalizedBox[]>([]);
  const [searchTermsRaw, setSearchTermsRaw] = useState("");
  const [dragStart, setDragStart] = useState<{ xRatio: number; yRatio: number } | null>(null);
  const [dragCurr, setDragCurr] = useState<{ xRatio: number; yRatio: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  const cleanupDoc = useCallback(async () => {
    if (pdfDoc) {
      try {
        await pdfDoc.destroy();
      } catch {
        // Ignore
      }
    }
  }, [pdfDoc]);

  useEffect(() => {
    return () => {
      void cleanupDoc();
    };
  }, [cleanupDoc]);

  const handleReset = () => {
    void cleanupDoc();
    setPdfDoc(null);
    setNumPages(0);
    setBoxes([]);
    setSearchTermsRaw("");
    setPagePtSizes([]);
    resetAll();
  };

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const entry = entries[0];
    await cleanupDoc();
    setFiles([entry]);
    setState("selected");
    setBoxes([]);

    try {
      const bytes = new Uint8Array(await entry.file.arrayBuffer());
      const doc = await openPdfJsDocument(bytes);
      const sizes: Array<{ width: number; height: number }> = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const p = await doc.getPage(i);
        const vp = p.getViewport({ scale: 1 });
        sizes.push({ width: vp.width, height: vp.height });
        p.cleanup();
      }
      setPagePtSizes(sizes);
      setPdfDoc(doc);
      setNumPages(doc.numPages);
      setCurrentPage(1);
    } catch (err) {
      setValidationError(formatFriendlyPdfError(err));
    }
  };

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    void renderPageToCanvas(pdfDoc, currentPage, canvasRef.current, 1.35);
  }, [pdfDoc, currentPage]);

  const getRel = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = layerRef.current!.getBoundingClientRect();
    return {
      xRatio: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      yRatio: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handleRedact = () => {
    if (!files[0]) return;
    const file = files[0].file;
    const searchTerms = searchTermsRaw
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (boxes.length === 0 && searchTerms.length === 0) {
      setValidationError("Draw at least one redaction box or enter text terms to redact.");
      return;
    }

    void runProcessor("Applying permanent MuPDF WASM redaction...", async (reportProgress) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const ptBoxes: RedactionBox[] = boxes.map((b) => {
        const sz = pagePtSizes[b.pageIndex] || { width: 595, height: 842 };
        return {
          pageIndex: b.pageIndex,
          x: b.xRatio * sz.width,
          y: b.yRatio * sz.height,
          width: b.wRatio * sz.width,
          height: b.hRatio * sz.height,
        };
      });

      const res = await redactPdfWithMuPdf(
        bytes,
        { boxes: ptBoxes, searchTerms, blackBoxes: true },
        (pct) => reportProgress(pct)
      );

      const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      return {
        blob,
        filename: `${stripPdfExtension(file.name)}-redacted.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        summary: `Permanently redacted ${res.redactionCount} regions/matches`,
        previewUrl: URL.createObjectURL(blob),
      };
    });
  };

  const pageBoxes = boxes.filter((b) => b.pageIndex === currentPage - 1);

  return (
    <div className="space-y-6">
      <Alert variant="warning" title="True Content Redaction (Permanent)">
        Unlike drawing a black rectangle, MuPDF WebAssembly permanently strips underlying text,
        graphics, and image pixels inside redacted areas. Verify the preview before distributing.
      </Alert>

      {!pdfDoc && (
        <FileUpload
          onFilesSelected={(e) => void handleFilesSelected(e)}
          onValidationError={setValidationError}
        />
      )}

      {pdfDoc && files.length > 0 && (
        <div className="space-y-5">
          <FileList
            files={files}
            pageCounts={{ [files[0].id]: numPages }}
            onRemove={handleReset}
          />

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Text Terms to Redact Across All Pages (comma or newline separated)
              </label>
              <textarea
                rows={2}
                value={searchTermsRaw}
                onChange={(e) => setSearchTermsRaw(e.target.value)}
                placeholder="e.g. Confidential, SSN-123-45, Secret"
                className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={boxes.length === 0}
                  onClick={() => setBoxes((p) => p.slice(0, -1))}
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  <span>Undo Box</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={boxes.length === 0}
                  onClick={() => setBoxes([])}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear Boxes ({boxes.length})</span>
                </Button>
              </div>
              <Button variant="danger" size="lg" disabled={state === "processing"} onClick={handleRedact}>
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                <span>Apply Permanent Redaction</span>
              </Button>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-100 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs font-semibold tabular-nums">
                  Page {currentPage} of {numPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= numPages}
                  onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <span className="text-xs text-slate-500">
                Click and drag on the page to mark regions for redaction
              </span>
            </div>

            <div className="flex justify-center overflow-auto">
              <div
                ref={layerRef}
                onPointerDown={(e) => {
                  const pt = getRel(e);
                  setDragStart(pt);
                  setDragCurr(pt);
                }}
                onPointerMove={(e) => {
                  if (dragStart) setDragCurr(getRel(e));
                }}
                onPointerUp={() => {
                  if (dragStart && dragCurr) {
                    const wRatio = Math.abs(dragCurr.xRatio - dragStart.xRatio);
                    const hRatio = Math.abs(dragCurr.yRatio - dragStart.yRatio);
                    if (wRatio > 0.01 && hRatio > 0.01) {
                      setBoxes((prev) => [
                        ...prev,
                        {
                          pageIndex: currentPage - 1,
                          xRatio: Math.min(dragStart.xRatio, dragCurr.xRatio),
                          yRatio: Math.min(dragStart.yRatio, dragCurr.yRatio),
                          wRatio,
                          hRatio,
                        },
                      ]);
                    }
                  }
                  setDragStart(null);
                  setDragCurr(null);
                }}
                className="relative inline-block shadow-lg bg-white select-none touch-none cursor-crosshair"
              >
                <canvas ref={canvasRef} className="block max-w-full h-auto" />
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  {pageBoxes.map((b, i) => (
                    <rect
                      key={i}
                      x={b.xRatio * 100}
                      y={b.yRatio * 100}
                      width={b.wRatio * 100}
                      height={b.hRatio * 100}
                      fill="#000000"
                      fillOpacity={0.78}
                      stroke="#ef4444"
                      strokeWidth={0.4}
                    />
                  ))}
                  {dragStart && dragCurr && (
                    <rect
                      x={Math.min(dragStart.xRatio, dragCurr.xRatio) * 100}
                      y={Math.min(dragStart.yRatio, dragCurr.yRatio) * 100}
                      width={Math.abs(dragCurr.xRatio - dragStart.xRatio) * 100}
                      height={Math.abs(dragCurr.yRatio - dragStart.yRatio) * 100}
                      fill="#000000"
                      fillOpacity={0.5}
                      stroke="#ef4444"
                      strokeWidth={0.4}
                    />
                  )}
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={handleReset} />}
    </div>
  );
}

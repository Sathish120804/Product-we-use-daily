"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Highlighter,
  ImagePlus,
  PenTool,
  Pencil,
  RotateCw,
  Save,
  Square,
  Stamp,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Alert } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { formatFriendlyPdfError } from "@/lib/file-validation/pdf-validation";
import { openPdfJsDocument, renderPageToCanvas } from "@/lib/pdf/pdfjs-client";
import {
  addWatermarkToPdf,
  applyEditorChangesToPdf,
  readAcroFormFields,
  type EditorOverlayItem,
  type FormFieldSnapshot,
} from "@/lib/pdf/pdf-ops-sec-meta";
import { stripPdfExtension } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export type WorkspaceMode = "editor" | "studio" | "annotate" | "sign";
type ActiveTool = "select" | "text" | "image" | "sign" | "highlight" | "rect" | "ink";

export function InteractivePdfWorkspace({ mode }: { mode: WorkspaceMode }) {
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
  const [currentPage, setCurrentPage] = useState(1); // 1-based
  const [activeTool, setActiveTool] = useState<ActiveTool>(
    mode === "sign" ? "sign" : mode === "annotate" ? "highlight" : "text"
  );

  // Overlays & page operations
  const [overlays, setOverlays] = useState<EditorOverlayItem[]>([]);
  const [rotations, setRotations] = useState<Record<number, number>>({});
  const [deletedPages, setDeletedPages] = useState<Set<number>>(new Set());

  // Tool settings
  const [textInput, setTextInput] = useState("Sample Text");
  const [fontSize, setFontSize] = useState(16);
  const [colorHex, setColorHex] = useState(mode === "annotate" ? "#eab308" : "#1e293b");
  const [imageWidthPct, setImageWidthPct] = useState(25);
  const [pendingImg, setPendingImg] = useState<{
    bytes: Uint8Array;
    type: "png" | "jpg";
    previewUrl: string;
  } | null>(null);

  // Signature state
  const [sigMode, setSigMode] = useState<"draw" | "type" | "upload">("draw");
  const [typedSig, setTypedSig] = useState("Sathish A");
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawingSig, setIsDrawingSig] = useState(false);

  // Form fields
  const [formFields, setFormFields] = useState<FormFieldSnapshot[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string | boolean>>({});
  const [flattenForms, setFlattenForms] = useState(false);

  // Studio optional watermark
  const [studioWatermark, setStudioWatermark] = useState("");

  // Interactive page drawing
  const pageCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayLayerRef = useRef<HTMLDivElement>(null);
  const [dragStart, setDragStart] = useState<{ xRatio: number; yRatio: number } | null>(null);
  const [dragCurr, setDragCurr] = useState<{ xRatio: number; yRatio: number } | null>(null);
  const [inkStroke, setInkStroke] = useState<Array<{ xRatio: number; yRatio: number }>>([]);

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
    setCurrentPage(1);
    setOverlays([]);
    setRotations({});
    setDeletedPages(new Set());
    setFormFields([]);
    setFormValues({});
    setStudioWatermark("");
    if (pendingImg?.previewUrl) URL.revokeObjectURL(pendingImg.previewUrl);
    setPendingImg(null);
    resetAll();
  };

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const entry = entries[0];
    await cleanupDoc();
    setFiles([entry]);
    setState("selected");
    setOverlays([]);
    setRotations({});
    setDeletedPages(new Set());

    try {
      const bytes = new Uint8Array(await entry.file.arrayBuffer());
      const doc = await openPdfJsDocument(bytes);
      setPdfDoc(doc);
      setNumPages(doc.numPages);
      setCurrentPage(1);

      const fields = await readAcroFormFields(bytes);
      setFormFields(fields);
      const initialVals: Record<string, string | boolean> = {};
      for (const f of fields) initialVals[f.name] = f.value;
      setFormValues(initialVals);
    } catch (err) {
      setValidationError(formatFriendlyPdfError(err));
    }
  };

  useEffect(() => {
    if (!pdfDoc || !pageCanvasRef.current) return;
    const rot = rotations[currentPage - 1] ?? 0;
    void renderPageToCanvas(pdfDoc, currentPage, pageCanvasRef.current, 1.35, rot);
  }, [pdfDoc, currentPage, rotations]);

  // Signature drawing pad helpers
  const clearSigPad = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const getSigPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const buildSignaturePngBytes = async (): Promise<Uint8Array | null> => {
    if (sigMode === "upload") {
      return pendingImg ? pendingImg.bytes : null;
    }
    if (sigMode === "type") {
      if (!typedSig.trim()) return null;
      const c = document.createElement("canvas");
      c.width = 480;
      c.height = 140;
      const ctx = c.getContext("2d")!;
      ctx.font = "italic 54px Georgia, 'Times New Roman', serif";
      ctx.fillStyle = "#0f172a";
      ctx.textBaseline = "middle";
      ctx.fillText(typedSig.trim(), 16, 72);
      const blob = await new Promise<Blob | null>((r) => c.toBlob((b) => r(b), "image/png"));
      if (!blob) return null;
      return new Uint8Array(await blob.arrayBuffer());
    }
    const canvas = sigCanvasRef.current;
    if (!canvas) return null;
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob((b) => r(b), "image/png"));
    if (!blob) return null;
    return new Uint8Array(await blob.arrayBuffer());
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const imgFile = e.target.files?.[0];
    if (!imgFile) return;
    const isJpg = /jpe?g$/i.test(imgFile.name) || imgFile.type === "image/jpeg";
    const bytes = new Uint8Array(await imgFile.arrayBuffer());
    if (pendingImg?.previewUrl) URL.revokeObjectURL(pendingImg.previewUrl);
    const previewUrl = URL.createObjectURL(imgFile);
    setPendingImg({ bytes, type: isJpg ? "jpg" : "png", previewUrl });
  };

  const getRelativeCoords = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = overlayLayerRef.current!.getBoundingClientRect();
    const xRatio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const yRatio = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    return { xRatio, yRatio };
  };

  const handleCanvasPointerDown = async (e: React.PointerEvent<HTMLDivElement>) => {
    if (!overlayLayerRef.current) return;
    const pt = getRelativeCoords(e);
    const pageIndex = currentPage - 1;

    if (activeTool === "text") {
      if (!textInput.trim()) return;
      setOverlays((prev) => [
        ...prev,
        {
          id: `ov-${Date.now()}`,
          pageIndex,
          kind: "text",
          xRatio: pt.xRatio,
          yRatio: pt.yRatio,
          text: textInput,
          fontSize,
          colorHex,
          opacity: 1,
        },
      ]);
      return;
    }

    if (activeTool === "image") {
      if (!pendingImg) {
        setValidationError("Please choose a PNG or JPG image first before clicking on the page.");
        return;
      }
      setOverlays((prev) => [
        ...prev,
        {
          id: `ov-${Date.now()}`,
          pageIndex,
          kind: "image",
          xRatio: pt.xRatio,
          yRatio: pt.yRatio,
          widthRatio: imageWidthPct / 100,
          imageBytes: pendingImg.bytes,
          imageType: pendingImg.type,
          opacity: 1,
        },
      ]);
      return;
    }

    if (activeTool === "sign") {
      const sigBytes = await buildSignaturePngBytes();
      if (!sigBytes) {
        setValidationError("Please draw, type, or upload a signature first.");
        return;
      }
      setOverlays((prev) => [
        ...prev,
        {
          id: `ov-${Date.now()}`,
          pageIndex,
          kind: "image",
          xRatio: pt.xRatio,
          yRatio: pt.yRatio,
          widthRatio: imageWidthPct / 100,
          imageBytes: sigBytes,
          imageType: sigMode === "upload" && pendingImg ? pendingImg.type : "png",
          opacity: 1,
        },
      ]);
      return;
    }

    if (activeTool === "highlight" || activeTool === "rect") {
      setDragStart(pt);
      setDragCurr(pt);
    } else if (activeTool === "ink") {
      setInkStroke([pt]);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!overlayLayerRef.current) return;
    const pt = getRelativeCoords(e);
    if ((activeTool === "highlight" || activeTool === "rect") && dragStart) {
      setDragCurr(pt);
    } else if (activeTool === "ink" && inkStroke.length > 0) {
      setInkStroke((prev) => [...prev, pt]);
    }
  };

  const handleCanvasPointerUp = () => {
    const pageIndex = currentPage - 1;
    if ((activeTool === "highlight" || activeTool === "rect") && dragStart && dragCurr) {
      const xRatio = Math.min(dragStart.xRatio, dragCurr.xRatio);
      const yRatio = Math.min(dragStart.yRatio, dragCurr.yRatio);
      const widthRatio = Math.max(0.02, Math.abs(dragCurr.xRatio - dragStart.xRatio));
      const heightRatio = Math.max(0.015, Math.abs(dragCurr.yRatio - dragStart.yRatio));
      setOverlays((prev) => [
        ...prev,
        {
          id: `ov-${Date.now()}`,
          pageIndex,
          kind: activeTool,
          xRatio,
          yRatio,
          widthRatio,
          heightRatio,
          colorHex,
          opacity: activeTool === "highlight" ? 0.35 : 1,
          strokeWidth: 2,
        },
      ]);
      setDragStart(null);
      setDragCurr(null);
    } else if (activeTool === "ink" && inkStroke.length > 1) {
      setOverlays((prev) => [
        ...prev,
        {
          id: `ov-${Date.now()}`,
          pageIndex,
          kind: "ink",
          xRatio: inkStroke[0].xRatio,
          yRatio: inkStroke[0].yRatio,
          inkPoints: inkStroke,
          colorHex,
          strokeWidth: 2.5,
          opacity: 1,
        },
      ]);
      setInkStroke([]);
    } else {
      setDragStart(null);
      setDragCurr(null);
      setInkStroke([]);
    }
  };

  const handleExport = () => {
    if (!files[0]) return;
    const file = files[0].file;

    void runProcessor("Applying edits and building PDF...", async () => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const keptOrder = Array.from({ length: numPages }, (_, idx) => idx).filter(
        (idx) => !deletedPages.has(idx)
      );
      if (keptOrder.length === 0) {
        throw new Error("Cannot export with all pages deleted.");
      }

      let res = await applyEditorChangesToPdf(bytes, {
        overlays,
        pageOrderZeroBased: keptOrder,
        rotationsByZeroIndex: rotations,
        formValues,
        flattenForms,
      });

      if (mode === "studio" && studioWatermark.trim()) {
        res = await addWatermarkToPdf(res.bytes, {
          mode: "text",
          text: studioWatermark.trim(),
          position: "diagonal",
          opacity: 0.2,
        });
      }

      const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      const suffix =
        mode === "sign"
          ? "signed"
          : mode === "annotate"
          ? "annotated"
          : mode === "studio"
          ? "studio"
          : "edited";
      return {
        blob,
        filename: `${stripPdfExtension(file.name)}-${suffix}.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        pageCount: res.pageCount,
        summary: `Applied ${overlays.length} overlays across ${res.pageCount} pages`,
        previewUrl: URL.createObjectURL(blob),
      };
    });
  };

  const currentOverlays = overlays.filter((o) => o.pageIndex === currentPage - 1);

  return (
    <div className="space-y-6">
      {!pdfDoc && (
        <FileUpload
          onFilesSelected={(e) => void handleFilesSelected(e)}
          onValidationError={setValidationError}
        />
      )}

      {mode === "sign" && (
        <Alert variant="info" title="Visual Electronic Signature Notice">
          Draw, type, or upload a visual signature image to place onto your document. This does not
          apply a cryptographic X.509 certificate or PKI digital signature.
        </Alert>
      )}

      {pdfDoc && files.length > 0 && (
        <div className="space-y-5">
          <FileList
            files={files}
            pageCounts={{ [files[0].id]: numPages }}
            onRemove={handleReset}
          />

          {/* Main Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "text" as const, label: "Add Text", icon: <Type className="h-3.5 w-3.5" /> },
                { id: "image" as const, label: "Add Image", icon: <ImagePlus className="h-3.5 w-3.5" /> },
                { id: "sign" as const, label: "Signature", icon: <PenTool className="h-3.5 w-3.5" /> },
                { id: "highlight" as const, label: "Highlight", icon: <Highlighter className="h-3.5 w-3.5" /> },
                { id: "rect" as const, label: "Rectangle", icon: <Square className="h-3.5 w-3.5" /> },
                { id: "ink" as const, label: "Freehand", icon: <Pencil className="h-3.5 w-3.5" /> },
              ].map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    setActiveTool(tool.id);
                    if (tool.id === "highlight") setColorHex("#eab308");
                    else if (colorHex === "#eab308") setColorHex("#1e293b");
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer",
                    activeTool === tool.id
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200"
                  )}
                >
                  {tool.icon}
                  <span>{tool.label}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={overlays.length === 0}
                onClick={() => setOverlays((prev) => prev.slice(0, -1))}
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>Undo</span>
              </Button>
              {(mode === "editor" || mode === "studio") && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setRotations((prev) => ({
                        ...prev,
                        [currentPage - 1]: ((prev[currentPage - 1] ?? 0) + 90) % 360,
                      }))
                    }
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>Rotate Page</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setDeletedPages((prev) => {
                        const next = new Set(prev);
                        if (next.has(currentPage - 1)) next.delete(currentPage - 1);
                        else next.add(currentPage - 1);
                        return next;
                      });
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{deletedPages.has(currentPage - 1) ? "Restore Page" : "Delete Page"}</span>
                  </Button>
                </>
              )}
              <Button size="md" disabled={state === "processing"} onClick={handleExport}>
                <Save className="h-4 w-4" />
                <span>Export PDF</span>
              </Button>
            </div>
          </div>

          {/* Active Tool Options Panel */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-3">
            {activeTool === "text" && (
              <>
                <div>
                  <label className="block text-xs font-semibold mb-1">Text to Place (click page to insert)</label>
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Font Size ({fontSize} pt)</label>
                  <input
                    type="range"
                    min={8}
                    max={48}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full accent-indigo-600 mt-2"
                  />
                </div>
              </>
            )}

            {activeTool === "image" && (
              <>
                <div>
                  <label className="block text-xs font-semibold mb-1">Select PNG or JPG Image</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={(e) => void handleImageFileChange(e)}
                    className="block w-full text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Width ({imageWidthPct}% of page)</label>
                  <input
                    type="range"
                    min={10}
                    max={80}
                    value={imageWidthPct}
                    onChange={(e) => setImageWidthPct(Number(e.target.value))}
                    className="w-full accent-indigo-600 mt-2"
                  />
                </div>
              </>
            )}

            {activeTool === "sign" && (
              <div className="lg:col-span-2 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {(["draw", "type", "upload"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSigMode(m)}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize cursor-pointer ${
                          sigMode === m
                            ? "bg-indigo-600 text-white"
                            : "border border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {m} Signature
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-slate-500">Click anywhere on the PDF page below to stamp signature</span>
                </div>

                {sigMode === "draw" && (
                  <div className="flex items-center gap-3">
                    <canvas
                      ref={sigCanvasRef}
                      width={380}
                      height={110}
                      onPointerDown={(e) => {
                        setIsDrawingSig(true);
                        const ctx = sigCanvasRef.current?.getContext("2d");
                        const p = getSigPoint(e);
                        if (ctx) {
                          ctx.strokeStyle = "#0f172a";
                          ctx.lineWidth = 2.6;
                          ctx.lineCap = "round";
                          ctx.beginPath();
                          ctx.moveTo(p.x, p.y);
                        }
                      }}
                      onPointerMove={(e) => {
                        if (!isDrawingSig) return;
                        const ctx = sigCanvasRef.current?.getContext("2d");
                        const p = getSigPoint(e);
                        ctx?.lineTo(p.x, p.y);
                        ctx?.stroke();
                      }}
                      onPointerUp={() => setIsDrawingSig(false)}
                      onPointerLeave={() => setIsDrawingSig(false)}
                      className="rounded-xl border border-slate-300 bg-white touch-none cursor-crosshair"
                    />
                    <Button variant="outline" size="sm" onClick={clearSigPad}>
                      <Eraser className="h-3.5 w-3.5" />
                      <span>Clear</span>
                    </Button>
                  </div>
                )}

                {sigMode === "type" && (
                  <input
                    type="text"
                    value={typedSig}
                    onChange={(e) => setTypedSig(e.target.value)}
                    placeholder="Type your signature..."
                    className="h-10 w-full max-w-sm rounded-xl border border-slate-200 px-3 font-serif italic text-lg dark:border-slate-700 dark:bg-slate-950"
                  />
                )}

                {sigMode === "upload" && (
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={(e) => void handleImageFileChange(e)}
                    className="block w-full text-xs"
                  />
                )}
              </div>
            )}

            {(activeTool === "text" ||
              activeTool === "highlight" ||
              activeTool === "rect" ||
              activeTool === "ink") && (
              <div>
                <label className="block text-xs font-semibold mb-1">Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={colorHex}
                    onChange={(e) => setColorHex(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-200"
                  />
                  <span className="text-xs text-slate-500">
                    {activeTool === "highlight" || activeTool === "rect" || activeTool === "ink"
                      ? "Click & drag directly on the page below"
                      : "Click anywhere on the page below"}
                  </span>
                </div>
              </div>
            )}

            {mode === "studio" && (
              <div>
                <label className="flex items-center gap-1 text-xs font-semibold mb-1">
                  <Stamp className="h-3.5 w-3.5 text-indigo-600" />
                  Optional Studio Watermark
                </label>
                <input
                  type="text"
                  value={studioWatermark}
                  onChange={(e) => setStudioWatermark(e.target.value)}
                  placeholder="e.g. CONFIDENTIAL (optional)"
                  className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            )}
          </div>

          {/* AcroForm Fields Panel (if PDF has form fields) */}
          {formFields.length > 0 && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-900 dark:bg-indigo-950/20 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  <CheckSquare className="h-4 w-4 text-indigo-600" />
                  <span>Detected Form Fields ({formFields.length})</span>
                </h3>
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={flattenForms}
                    onChange={(e) => setFlattenForms(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  <span>Flatten form fields on export</span>
                </label>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {formFields.map((field) => (
                  <div key={field.name} className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                      {field.name}
                    </label>
                    {field.type === "checkbox" ? (
                      <input
                        type="checkbox"
                        checked={Boolean(formValues[field.name])}
                        onChange={(e) =>
                          setFormValues((p) => ({ ...p, [field.name]: e.target.checked }))
                        }
                        className="h-4 w-4 rounded"
                      />
                    ) : field.options && field.options.length > 0 ? (
                      <select
                        value={String(formValues[field.name] || "")}
                        onChange={(e) =>
                          setFormValues((p) => ({ ...p, [field.name]: e.target.value }))
                        }
                        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      >
                        <option value="">-- Select --</option>
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={String(formValues[field.name] || "")}
                        onChange={(e) =>
                          setFormValues((p) => ({ ...p, [field.name]: e.target.value }))
                        }
                        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Page Navigation + Interactive Canvas */}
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
                  {deletedPages.has(currentPage - 1) && (
                    <span className="ml-2 text-red-600">(Marked for deletion)</span>
                  )}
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
                {currentOverlays.length} {currentOverlays.length === 1 ? "overlay" : "overlays"} on this page
              </span>
            </div>

            <div className="flex justify-center overflow-auto">
              <div
                ref={overlayLayerRef}
                onPointerDown={(e) => void handleCanvasPointerDown(e)}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                className={cn(
                  "relative inline-block shadow-lg bg-white select-none touch-none cursor-crosshair",
                  deletedPages.has(currentPage - 1) && "opacity-40"
                )}
              >
                <canvas ref={pageCanvasRef} className="block max-w-full h-auto" />

                {/* Live overlay preview */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  {currentOverlays.map((ov) => {
                    if (ov.kind === "highlight" || ov.kind === "rect") {
                      return (
                        <rect
                          key={ov.id}
                          x={ov.xRatio * 100}
                          y={ov.yRatio * 100}
                          width={(ov.widthRatio ?? 0.2) * 100}
                          height={(ov.heightRatio ?? 0.05) * 100}
                          fill={ov.kind === "highlight" ? ov.colorHex || "#eab308" : "none"}
                          fillOpacity={ov.kind === "highlight" ? 0.35 : 0}
                          stroke={ov.kind === "rect" ? ov.colorHex || "#0f172a" : "none"}
                          strokeWidth={0.5}
                        />
                      );
                    }
                    if (ov.kind === "ink" && ov.inkPoints && ov.inkPoints.length > 1) {
                      const d = ov.inkPoints
                        .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.xRatio * 100} ${p.yRatio * 100}`)
                        .join(" ");
                      return (
                        <path
                          key={ov.id}
                          d={d}
                          fill="none"
                          stroke={ov.colorHex || "#0f172a"}
                          strokeWidth={0.55}
                          strokeLinecap="round"
                        />
                      );
                    }
                    return null;
                  })}

                  {dragStart && dragCurr && (
                    <rect
                      x={Math.min(dragStart.xRatio, dragCurr.xRatio) * 100}
                      y={Math.min(dragStart.yRatio, dragCurr.yRatio) * 100}
                      width={Math.abs(dragCurr.xRatio - dragStart.xRatio) * 100}
                      height={Math.abs(dragCurr.yRatio - dragStart.yRatio) * 100}
                      fill={activeTool === "highlight" ? colorHex : "none"}
                      fillOpacity={0.3}
                      stroke={colorHex}
                      strokeWidth={0.4}
                    />
                  )}

                  {inkStroke.length > 1 && (
                    <path
                      d={inkStroke
                        .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.xRatio * 100} ${p.yRatio * 100}`)
                        .join(" ")}
                      fill="none"
                      stroke={colorHex}
                      strokeWidth={0.55}
                    />
                  )}
                </svg>

                {/* HTML text & signature/image badges for accurate visual preview */}
                {currentOverlays.map((ov) => {
                  if (ov.kind === "text" && ov.text) {
                    return (
                      <div
                        key={ov.id}
                        style={{
                          left: `${ov.xRatio * 100}%`,
                          top: `${ov.yRatio * 100}%`,
                          color: ov.colorHex || "#0f172a",
                          fontSize: `${Math.max(10, (ov.fontSize ?? 16) * 0.9)}px`,
                        }}
                        className="pointer-events-none absolute font-sans leading-tight whitespace-pre"
                      >
                        {ov.text}
                      </div>
                    );
                  }
                  if (ov.kind === "image") {
                    return (
                      <div
                        key={ov.id}
                        style={{
                          left: `${ov.xRatio * 100}%`,
                          top: `${ov.yRatio * 100}%`,
                          width: `${(ov.widthRatio ?? 0.25) * 100}%`,
                        }}
                        className="pointer-events-none absolute rounded border border-indigo-500/70 bg-indigo-500/10 px-2 py-1 text-[10px] font-semibold text-indigo-700"
                      >
                        Image / Signature
                      </div>
                    );
                  }
                  return null;
                })}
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

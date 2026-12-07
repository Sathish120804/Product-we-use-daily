"use client";

import React, { useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { Button } from "@/components/ui/Button";
import { Alert, Badge } from "@/components/ui/Card";
import { triggerBlobDownload } from "@/lib/downloads/download";
import { formatFriendlyPdfError } from "@/lib/file-validation/pdf-validation";
import { extractTextByPage, type PageTextExtraction } from "@/lib/pdf/pdfjs-client";
import { inspectPdfComplete, type PdfInspectionReport } from "@/lib/pdf/pdf-ops-sec-meta";
import { formatBytes, stripPdfExtension } from "@/lib/utils/format";
import type { ProcessingState } from "@/types/tool";

export type InspectorMode =
  | "inspector"
  | "size-analyzer"
  | "structure"
  | "page-dimensions"
  | "version"
  | "fonts"
  | "color-space"
  | "word-counter";

export function PdfInspectorTools({ mode }: { mode: InspectorMode }) {
  const [files, setFiles] = useState<ValidatedFileEntry[]>([]);
  const [state, setState] = useState<ProcessingState>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [report, setReport] = useState<PdfInspectionReport | null>(null);
  const [textPages, setTextPages] = useState<PageTextExtraction[] | null>(null);
  const [dimUnit, setDimUnit] = useState<"pt" | "mm" | "in">("mm");

  const resetAll = () => {
    setFiles([]);
    setState("idle");
    setErrorMessage("");
    setReport(null);
    setTextPages(null);
  };

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const entry = entries[0];
    setFiles([entry]);
    setState("processing");
    setErrorMessage("");
    setReport(null);
    setTextPages(null);

    try {
      const bytes = new Uint8Array(await entry.file.arrayBuffer());
      if (mode === "word-counter") {
        const pages = await extractTextByPage(bytes);
        setTextPages(pages);
      } else {
        const rep = await inspectPdfComplete(bytes);
        setReport(rep);
      }
      setState("completed");
    } catch (err) {
      setState("error");
      setErrorMessage(formatFriendlyPdfError(err));
    }
  };

  const exportJsonReport = () => {
    if (!files[0] || !report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    triggerBlobDownload(blob, `${stripPdfExtension(files[0].file.name)}-${mode}-report.json`);
  };

  const exportDimensionsCsv = () => {
    if (!files[0] || !report) return;
    const header = "Page,Width_pt,Height_pt,Width_mm,Height_mm,Width_in,Height_in,Orientation,Paper_Match,Rotation\n";
    const rows = report.pages
      .map(
        (p) =>
          `${p.pageNumber},${p.widthPt},${p.heightPt},${p.widthMm},${p.heightMm},${p.widthIn},${p.heightIn},${p.orientation},${p.paperMatch},${p.rotation}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    triggerBlobDownload(blob, `${stripPdfExtension(files[0].file.name)}-dimensions.csv`);
  };

  const exportWordsCsv = () => {
    if (!files[0] || !textPages) return;
    const header = "Page,Words,Characters,Characters_No_Spaces,Lines\n";
    const rows = textPages
      .map((p) => `${p.pageNumber},${p.wordCount},${p.charCount},${p.charCountNoSpaces},${p.lineCount}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    triggerBlobDownload(blob, `${stripPdfExtension(files[0].file.name)}-word-count.csv`);
  };

  return (
    <div className="space-y-6">
      <FileUpload
        onFilesSelected={(e) => void handleFilesSelected(e)}
        onValidationError={(msg) => {
          setState("error");
          setErrorMessage(msg);
        }}
      />

      {files.length > 0 && <FileList files={files} onRemove={resetAll} />}

      {state !== "completed" && (
        <ProcessingStatus
          state={state}
          message="Inspecting PDF locally..."
          errorMessage={errorMessage}
        />
      )}

      {report && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Inspection Results ({report.pageCount} {report.pageCount === 1 ? "page" : "pages"} &middot;{" "}
              {formatBytes(report.fileSizeBytes)})
            </h2>
            <div className="flex flex-wrap gap-2">
              {mode === "page-dimensions" ? (
                <Button variant="outline" size="sm" onClick={exportDimensionsCsv}>
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={exportJsonReport}>
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON Report</span>
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={resetAll}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </Button>
            </div>
          </div>

          {/* 1. Metadata Inspector */}
          {mode === "inspector" && (
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {[
                    ["Title", report.metadata.title],
                    ["Author", report.metadata.author],
                    ["Subject", report.metadata.subject],
                    ["Keywords", report.metadata.keywords],
                    ["Creator Application", report.metadata.creator],
                    ["PDF Producer", report.metadata.producer],
                    ["Creation Date", report.metadata.creationDate],
                    ["Modification Date", report.metadata.modificationDate],
                    ["XMP Metadata Stream", report.hasXmpMetadata ? "Present" : "Not present"],
                    ["PDF Header Version", report.headerVersion ? `PDF ${report.headerVersion}` : "Unknown"],
                  ].map(([label, val]) => (
                    <tr key={label} className="bg-white dark:bg-slate-900">
                      <th className="w-48 px-4 py-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-950/60">
                        {label}
                      </th>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100 break-all">
                        {val || <span className="text-slate-400 italic">Not set</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 2. Size Analyzer */}
          {mode === "size-analyzer" && (
            <div className="space-y-4">
              {[
                { label: "Embedded Images", bytes: report.sizeBreakdown.imagesBytes },
                { label: "Embedded Fonts", bytes: report.sizeBreakdown.fontsBytes },
                { label: "Page Content Streams", bytes: report.sizeBreakdown.contentStreamsBytes },
                { label: "Metadata (XMP)", bytes: report.sizeBreakdown.metadataBytes },
                { label: "Other Streams", bytes: report.sizeBreakdown.otherStreamsBytes },
                { label: "Dictionaries, XRef & Container Overhead", bytes: report.sizeBreakdown.overheadBytes },
              ].map((row) => {
                const pct =
                  report.fileSizeBytes > 0
                    ? Math.min(100, Math.round((row.bytes / report.fileSizeBytes) * 100))
                    : 0;
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-700 dark:text-slate-300">{row.label}</span>
                      <span className="tabular-nums text-slate-900 dark:text-white">
                        {formatBytes(row.bytes)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 3. Structure Inspector */}
          {mode === "structure" && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {[
                ["Indirect Objects", report.structure.totalIndirectObjects],
                ["Streams", report.structure.streamCount],
                ["Dictionaries", report.structure.dictCount],
                ["Font Dictionaries", report.structure.fontObjectCount],
                ["Image XObjects", report.structure.imageObjectCount],
                ["Annotations", report.structure.totalAnnotations],
                ["AcroForm Fields", report.formFieldCount],
                ["Embedded Files", report.embeddedFileCount],
                ["Bookmarks / Outlines", report.hasOutlines ? "Yes" : "No"],
                ["XMP Metadata", report.hasXmpMetadata ? "Present" : "None"],
              ].map(([k, v]) => (
                <div
                  key={String(k)}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{k}</div>
                  <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{v}</div>
                </div>
              ))}
            </div>
          )}

          {/* 4. Page Dimensions */}
          {mode === "page-dimensions" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Display unit:</span>
                {(["mm", "in", "pt"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setDimUnit(u)}
                    className={`rounded-lg px-2.5 py-1 font-medium cursor-pointer ${
                      dimUnit === u
                        ? "bg-indigo-600 text-white"
                        : "border border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {u.toUpperCase()}
                  </button>
                ))}
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                    <tr>
                      <th className="px-4 py-2.5">Page</th>
                      <th className="px-4 py-2.5">Width ({dimUnit})</th>
                      <th className="px-4 py-2.5">Height ({dimUnit})</th>
                      <th className="px-4 py-2.5">Paper Match</th>
                      <th className="px-4 py-2.5">Orientation</th>
                      <th className="px-4 py-2.5">Rotation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {report.pages.map((p) => (
                      <tr key={p.pageNumber}>
                        <td className="px-4 py-2.5 font-medium">{p.pageNumber}</td>
                        <td className="px-4 py-2.5 tabular-nums">
                          {dimUnit === "mm" ? p.widthMm : dimUnit === "in" ? p.widthIn : p.widthPt}
                        </td>
                        <td className="px-4 py-2.5 tabular-nums">
                          {dimUnit === "mm" ? p.heightMm : dimUnit === "in" ? p.heightIn : p.heightPt}
                        </td>
                        <td className="px-4 py-2.5">{p.paperMatch}</td>
                        <td className="px-4 py-2.5">{p.orientation}</td>
                        <td className="px-4 py-2.5">{p.rotation}°</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. Version Checker */}
          {mode === "version" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["Header PDF Version", report.headerVersion ? `PDF ${report.headerVersion}` : "Not detected"],
                ["Catalog /Version Override", report.catalogVersion || "None (uses header)"],
                ["PDF/A Identification Marker", report.pdfaHint || "None detected"],
                ["Encryption", report.isEncrypted ? "Encrypted" : "Unencrypted"],
                ["AcroForm Interactive Form", report.hasAcroForm ? `Yes (${report.formFieldCount} fields)` : "No"],
                ["XMP Metadata", report.hasXmpMetadata ? "Present" : "Not present"],
              ].map(([k, v]) => (
                <div key={String(k)} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="text-xs text-slate-500">{k}</div>
                  <div className="mt-1 text-base font-bold text-slate-900 dark:text-white">{v}</div>
                </div>
              ))}
            </div>
          )}

          {/* 6. Font Inspector */}
          {mode === "fonts" && (
            <div>
              {report.fonts.length === 0 ? (
                <Alert variant="info">
                  No font dictionaries were found. This document may contain only scanned images or
                  outlined vector text.
                </Alert>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950">
                      <tr>
                        <th className="px-4 py-2.5">Font Name</th>
                        <th className="px-4 py-2.5">Type</th>
                        <th className="px-4 py-2.5">Embedded</th>
                        <th className="px-4 py-2.5">Subset</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {report.fonts.map((f, i) => (
                        <tr key={`${f.name}-${i}`}>
                          <td className="px-4 py-2.5 font-mono text-xs">{f.name}</td>
                          <td className="px-4 py-2.5">{f.subtype}</td>
                          <td className="px-4 py-2.5">
                            <Badge variant={f.embedded ? "green" : "amber"}>
                              {f.embedded ? "Embedded" : "Standard / Referenced"}
                            </Badge>
                          </td>
                          <td className="px-4 py-2.5">{f.subset ? "Yes" : "No"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 7. Color Space Inspector */}
          {mode === "color-space" && (
            <div className="space-y-3">
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-950">
                    <tr>
                      <th className="px-4 py-2.5">Detected Color Space</th>
                      <th className="px-4 py-2.5">Where Declared</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {report.colorSpaces.map((cs, i) => (
                      <tr key={`${cs.name}-${i}`}>
                        <td className="px-4 py-2.5 font-semibold">{cs.name}</td>
                        <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">{cs.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500">
                Note: Color spaces are read from declared PDF page resources, image XObjects, and catalog OutputIntents.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 8. Word Counter */}
      {mode === "word-counter" && textPages && (
        <div className="space-y-5">
          {(() => {
            const totalWords = textPages.reduce((s, p) => s + p.wordCount, 0);
            const totalChars = textPages.reduce((s, p) => s + p.charCount, 0);
            const totalCharsNoSpace = textPages.reduce((s, p) => s + p.charCountNoSpaces, 0);
            const readingMins = Math.max(1, Math.ceil(totalWords / 200));

            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Word &amp; Character Count ({textPages.length} pages)
                  </h2>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={exportWordsCsv}>
                      <Download className="h-3.5 w-3.5" />
                      <span>Export CSV</span>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={resetAll}>
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    ["Total Words", totalWords.toLocaleString()],
                    ["Characters (with spaces)", totalChars.toLocaleString()],
                    ["Characters (no spaces)", totalCharsNoSpace.toLocaleString()],
                    ["Est. Reading Time", totalWords === 0 ? "0 min" : `~${readingMins} min`],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                      <div className="text-xs text-slate-500">{k}</div>
                      <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{v}</div>
                    </div>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950">
                      <tr>
                        <th className="px-4 py-2.5">Page</th>
                        <th className="px-4 py-2.5">Words</th>
                        <th className="px-4 py-2.5">Characters</th>
                        <th className="px-4 py-2.5">No Spaces</th>
                        <th className="px-4 py-2.5">Lines</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {textPages.map((p) => (
                        <tr key={p.pageNumber}>
                          <td className="px-4 py-2 font-medium">Page {p.pageNumber}</td>
                          <td className="px-4 py-2 tabular-nums">{p.wordCount.toLocaleString()}</td>
                          <td className="px-4 py-2 tabular-nums">{p.charCount.toLocaleString()}</td>
                          <td className="px-4 py-2 tabular-nums">{p.charCountNoSpaces.toLocaleString()}</td>
                          <td className="px-4 py-2 tabular-nums">{p.lineCount.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}

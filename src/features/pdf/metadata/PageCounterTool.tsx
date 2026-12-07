"use client";

import React, { useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Card";
import { triggerBlobDownload } from "@/lib/downloads/download";
import { formatFriendlyPdfError } from "@/lib/file-validation/pdf-validation";
import { getPdfPageCount } from "@/lib/pdf/pdf-ops-org";
import { formatBytes } from "@/lib/utils/format";

interface CountedFileRow {
  id: string;
  name: string;
  sizeBytes: number;
  pageCount: number | null;
  error?: string;
}

export function PageCounterTool() {
  const [rows, setRows] = useState<CountedFileRow[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    setError("");
    setBusy(true);
    try {
      const nextRows: CountedFileRow[] = [...rows];
      for (const entry of entries) {
        try {
          const bytes = new Uint8Array(await entry.file.arrayBuffer());
          const pageCount = await getPdfPageCount(bytes);
          nextRows.push({
            id: entry.id,
            name: entry.file.name,
            sizeBytes: entry.file.size,
            pageCount,
          });
        } catch (err) {
          nextRows.push({
            id: entry.id,
            name: entry.file.name,
            sizeBytes: entry.file.size,
            pageCount: null,
            error: formatFriendlyPdfError(err),
          });
        }
      }
      setRows(nextRows);
    } finally {
      setBusy(false);
    }
  };

  const totalPages = rows.reduce((s, r) => s + (r.pageCount ?? 0), 0);
  const totalBytes = rows.reduce((s, r) => s + r.sizeBytes, 0);

  const exportCsv = () => {
    const header = "Filename,Pages,Size_Bytes,Status\n";
    const body = rows
      .map(
        (r) =>
          `"${r.name.replace(/"/g, '""')}",${r.pageCount ?? 0},${r.sizeBytes},"${r.error ? "Error" : "OK"}"`
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8" });
    triggerBlobDownload(blob, "pdf-page-counts.csv");
  };

  return (
    <div className="space-y-6">
      <FileUpload
        multiple
        label="Upload one or multiple PDF files to count pages"
        onFilesSelected={(e) => void handleFilesSelected(e)}
        onValidationError={(msg) => setError(msg)}
      />

      {error && <Alert variant="error">{error}</Alert>}
      {busy && <p className="text-sm text-indigo-600">Counting pages locally...</p>}

      {rows.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Total: <span className="text-indigo-600 dark:text-indigo-400">{totalPages.toLocaleString()} pages</span>{" "}
              across {rows.length} {rows.length === 1 ? "file" : "files"} ({formatBytes(totalBytes)})
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={exportCsv}>
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setRows([])}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <th className="px-4 py-2.5">File Name</th>
                  <th className="px-4 py-2.5">Pages</th>
                  <th className="px-4 py-2.5">File Size</th>
                  <th className="px-4 py-2.5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2.5 font-medium">{r.name}</td>
                    <td className="px-4 py-2.5 font-bold tabular-nums">
                      {r.pageCount !== null ? r.pageCount.toLocaleString() : "—"}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums">{formatBytes(r.sizeBytes)}</td>
                    <td className="px-4 py-2.5 text-xs text-red-600 dark:text-red-400">
                      {r.error || "Ready"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

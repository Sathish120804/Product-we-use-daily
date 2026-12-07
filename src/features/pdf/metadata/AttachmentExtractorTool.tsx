"use client";

import React, { useState } from "react";
import { Archive, Download, Paperclip, RotateCcw } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { Alert } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { buildZipBlob, triggerBlobDownload } from "@/lib/downloads/download";
import { formatFriendlyPdfError } from "@/lib/file-validation/pdf-validation";
import { extractPdfAttachmentsClient } from "@/lib/pdf/pdfjs-client";
import { formatBytes, stripPdfExtension } from "@/lib/utils/format";

interface ExtractedAttachment {
  filename: string;
  description: string;
  sizeBytes: number;
  blob: Blob;
}

export function AttachmentExtractorTool() {
  const [files, setFiles] = useState<ValidatedFileEntry[]>([]);
  const [attachments, setAttachments] = useState<ExtractedAttachment[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const resetAll = () => {
    setFiles([]);
    setAttachments(null);
    setError("");
  };

  const handleFilesSelected = async (entries: ValidatedFileEntry[]) => {
    const entry = entries[0];
    setFiles([entry]);
    setError("");
    setAttachments(null);
    setLoading(true);
    try {
      const bytes = new Uint8Array(await entry.file.arrayBuffer());
      const items = await extractPdfAttachmentsClient(bytes);
      setAttachments(items);
    } catch (err) {
      setError(formatFriendlyPdfError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadZip = async () => {
    if (!attachments || !files[0]) return;
    const zip = await buildZipBlob(attachments.map((a) => ({ filename: a.filename, blob: a.blob })));
    triggerBlobDownload(zip, `${stripPdfExtension(files[0].file.name)}-attachments.zip`);
  };

  return (
    <div className="space-y-6">
      <FileUpload
        onFilesSelected={(e) => void handleFilesSelected(e)}
        onValidationError={(msg) => setError(msg)}
      />

      {files.length > 0 && <FileList files={files} onRemove={resetAll} />}
      {error && <Alert variant="error">{error}</Alert>}
      {loading && <p className="text-sm text-indigo-600">Scanning for embedded attachments...</p>}

      {attachments && attachments.length === 0 && (
        <Alert variant="info" title="No embedded attachments found">
          This PDF does not contain any embedded file attachments or portfolio items.
        </Alert>
      )}

      {attachments && attachments.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Found {attachments.length} Embedded {attachments.length === 1 ? "File" : "Files"}
            </h2>
            <div className="flex gap-2">
              {attachments.length > 1 && (
                <Button size="sm" onClick={() => void handleDownloadZip()}>
                  <Archive className="h-3.5 w-3.5" />
                  <span>Download All as ZIP</span>
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={resetAll}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </Button>
            </div>
          </div>

          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {attachments.map((item, idx) => (
              <li key={`${item.filename}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Paperclip className="h-4 w-4 shrink-0 text-indigo-600" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {item.filename}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatBytes(item.sizeBytes)}
                      {item.description && <> &middot; {item.description}</>}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => triggerBlobDownload(item.blob, item.filename)}>
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Code } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import { extractTextByPage } from "@/lib/pdf/pdfjs-client";
import { stripPdfExtension } from "@/lib/utils/format";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function PdfToHtmlTool() {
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

  const [includeStyles, setIncludeStyles] = useState(true);

  const handleConvert = () => {
    if (!files[0]) return;
    const file = files[0].file;

    void runProcessor("Converting PDF text blocks to semantic HTML...", async (reportProgress) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const pages = await extractTextByPage(bytes, (pct) => reportProgress(pct));
      const baseTitle = escapeHtml(stripPdfExtension(file.name));

      const sections = pages
        .map((p) => {
          const paragraphs = p.text
            .split(/\n+/)
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => `      <p>${escapeHtml(line)}</p>`)
            .join("\n");
          return `    <section class="pdf-page" data-page="${p.pageNumber}">\n      <h2>Page ${p.pageNumber}</h2>\n${paragraphs || "      <p><em>(No selectable text on this page)</em></p>"}\n    </section>`;
        })
        .join("\n");

      const styleBlock = includeStyles
        ? `  <style>\n    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; max-width: 820px; margin: 2rem auto; padding: 0 1rem; color: #0f172a; }\n    .pdf-page { margin-bottom: 2.5rem; padding-bottom: 1.5rem; border-bottom: 1px solid #e2e8f0; }\n    h2 { font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.05em; color: #4f46e5; }\n    p { margin: 0.6rem 0; }\n  </style>\n`
        : "";

      const html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${baseTitle}</title>\n${styleBlock}</head>\n<body>\n  <main>\n    <h1>${baseTitle}</h1>\n${sections}\n  </main>\n</body>\n</html>\n`;

      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      return {
        blob,
        filename: `${stripPdfExtension(file.name)}.html`,
        mimeType: "text/html",
        sizeBytes: blob.size,
        pageCount: pages.length,
        textContent: html,
        summary: `Converted ${pages.length} pages to semantic HTML`,
      };
    });
  };

  return (
    <div className="space-y-6">
      <FileUpload
        onFilesSelected={(entries: ValidatedFileEntry[]) => {
          setFiles([entries[0]]);
          setState("selected");
        }}
        onValidationError={setValidationError}
      />

      {files.length > 0 && (
        <div className="space-y-4">
          <FileList files={files} onRemove={resetAll} />

          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeStyles}
              onChange={(e) => setIncludeStyles(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            <span>Include clean responsive CSS styling</span>
          </label>

          <Button size="lg" disabled={state === "processing"} onClick={handleConvert}>
            <Code className="h-4 w-4" aria-hidden="true" />
            <span>Convert to HTML</span>
          </Button>
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={resetAll} />}
    </div>
  );
}

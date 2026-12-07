"use client";

import React, { useId, useRef, useState } from "react";
import { AlertCircle, UploadCloud } from "lucide-react";
import { validatePdfFile } from "@/lib/file-validation/pdf-validation";
import { cn } from "@/lib/utils/cn";

export interface ValidatedFileEntry {
  id: string;
  file: File;
  warning?: string;
}

interface FileUploadProps {
  multiple?: boolean;
  accept?: string;
  maxFiles?: number;
  label?: string;
  helperText?: string;
  disabled?: boolean;
  onFilesSelected: (entries: ValidatedFileEntry[]) => void;
  onValidationError: (message: string) => void;
}

export function FileUpload({
  multiple = false,
  accept = "application/pdf,.pdf",
  maxFiles = 30,
  label,
  helperText,
  disabled = false,
  onFilesSelected,
  onValidationError,
}: FileUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validating, setValidating] = useState(false);

  const processFileList = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || disabled) return;

    const files = Array.from(fileList).slice(0, multiple ? maxFiles : 1);
    if (multiple && fileList.length > maxFiles) {
      onValidationError(`You can upload up to ${maxFiles} PDF files at once.`);
      return;
    }

    setValidating(true);
    try {
      const validated: ValidatedFileEntry[] = [];
      for (const file of files) {
        const res = await validatePdfFile(file);
        if (!res.valid) {
          onValidationError(res.error || `"${file.name}" is not a valid PDF.`);
          return;
        }
        validated.push({
          id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          warning: res.warning,
        });
      }
      onFilesSelected(validated);
    } finally {
      setValidating(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void processFileList(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500",
          isDragging
            ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30"
            : "border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-indigo-500",
          disabled && "opacity-60 pointer-events-none"
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled || validating}
          onChange={(e) => void processFileList(e.target.files)}
          className="sr-only"
        />

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
          <UploadCloud className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
          {validating
            ? "Validating PDF signature..."
            : label || (multiple ? "Drop PDF files here or click to browse" : "Drop your PDF file here or click to browse")}
        </p>

        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 max-w-md">
          {helperText ||
            (multiple
              ? "Select one or multiple .pdf files. Files are validated and processed locally in your browser."
              : "Supports standard .pdf documents up to 100 MB (250 MB hard cap). Runs locally in your browser.")}
        </p>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs">
          {multiple ? "Select PDF Files" : "Select PDF File"}
        </span>
      </label>

      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <span>Zero server uploads — your document stays in your browser memory and is cleared on reset.</span>
      </p>
    </div>
  );
}

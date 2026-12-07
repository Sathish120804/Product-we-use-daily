"use client";

import React from "react";
import { ArrowDown, ArrowUp, FileText, Trash2 } from "lucide-react";
import { formatBytes } from "@/lib/utils/format";
import type { ValidatedFileEntry } from "./FileUpload";

interface FileListProps {
  files: ValidatedFileEntry[];
  onRemove: (id: string) => void;
  onMove?: (index: number, direction: -1 | 1) => void;
  pageCounts?: Record<string, number>;
}

export function FileList({ files, onRemove, onMove, pageCounts }: FileListProps) {
  if (files.length === 0) return null;

  return (
    <ul className="space-y-2" aria-label="Selected PDF files">
      {files.map((entry, idx) => (
        <li
          key={entry.id}
          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                {entry.file.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatBytes(entry.file.size)}
                {typeof pageCounts?.[entry.id] === "number" && (
                  <> &middot; {pageCounts[entry.id]} {pageCounts[entry.id] === 1 ? "page" : "pages"}</>
                )}
                {entry.warning && (
                  <span className="ml-2 text-amber-600 dark:text-amber-400">({entry.warning})</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onMove && files.length > 1 && (
              <>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onMove(idx, -1)}
                  aria-label={`Move ${entry.file.name} up`}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === files.length - 1}
                  onClick={() => onMove(idx, 1)}
                  aria-label={`Move ${entry.file.name} down`}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onRemove(entry.id)}
              aria-label={`Remove ${entry.file.name}`}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

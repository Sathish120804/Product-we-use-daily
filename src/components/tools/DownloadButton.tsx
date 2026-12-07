"use client";

import React from "react";
import { Download } from "lucide-react";
import { triggerBlobDownload } from "@/lib/downloads/download";
import { formatBytes } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";

interface DownloadButtonProps {
  blob: Blob;
  filename: string;
  label?: string;
  sizeBytes?: number;
  variant?: "primary" | "secondary" | "outline";
}

export function DownloadButton({
  blob,
  filename,
  label = "Download Result",
  sizeBytes,
  variant = "primary",
}: DownloadButtonProps) {
  return (
    <Button
      variant={variant}
      size="lg"
      onClick={() => triggerBlobDownload(blob, filename)}
      className="w-full sm:w-auto"
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      <span>
        {label}
        {typeof sizeBytes === "number" ? ` (${formatBytes(sizeBytes)})` : ""}
      </span>
    </Button>
  );
}

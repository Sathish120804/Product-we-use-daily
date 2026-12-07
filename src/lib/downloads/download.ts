import { sanitizeOutputFilename } from "@/lib/file-validation/pdf-validation";

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const safeName = sanitizeOutputFilename(filename);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = safeName;
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  // Delay revocation slightly so Safari/Firefox finish initiating download
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 4000);
}

export async function buildZipBlob(
  files: Array<{ filename: string; blob: Blob }>
): Promise<Blob> {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  const usedNames = new Set<string>();

  for (const file of files) {
    let safeName = sanitizeOutputFilename(file.filename, "file");
    if (usedNames.has(safeName)) {
      const dotIdx = safeName.lastIndexOf(".");
      const base = dotIdx > 0 ? safeName.slice(0, dotIdx) : safeName;
      const ext = dotIdx > 0 ? safeName.slice(dotIdx) : "";
      let counter = 2;
      while (usedNames.has(`${base}_${counter}${ext}`)) {
        counter++;
      }
      safeName = `${base}_${counter}${ext}`;
    }
    usedNames.add(safeName);
    zip.file(safeName, file.blob);
  }

  return zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });
}

export function revokeUrlSafely(url?: string | null): void {
  if (url && url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
}

export const MAX_RECOMMENDED_PDF_BYTES = 100 * 1024 * 1024; // 100 MB soft limit
export const MAX_HARD_PDF_BYTES = 250 * 1024 * 1024; // 250 MB hard browser safety limit
export const MAX_RECOMMENDED_IMAGE_BYTES = 25 * 1024 * 1024;

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
}

/**
 * Checks for %PDF- magic bytes within the first 1024 bytes of a buffer.
 * PDF 1.x/2.0 specifications allow leading whitespace/junk up to 1024 bytes before %PDF-.
 */
export function hasPdfMagicSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  const searchLen = Math.min(bytes.length, 1024);
  for (let i = 0; i <= searchLen - 5; i++) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      return true;
    }
  }
  return false;
}

export function extractPdfHeaderVersion(bytes: Uint8Array): string | null {
  const searchLen = Math.min(bytes.length, 1024);
  const decoder = new TextDecoder("ascii", { fatal: false });
  const headerText = decoder.decode(bytes.subarray(0, searchLen));
  const match = headerText.match(/%PDF-(\d+\.\d+)/);
  return match ? match[1] : null;
}

export async function validatePdfFile(file: File): Promise<FileValidationResult> {
  if (!file) {
    return { valid: false, error: "No file was selected." };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: `"${file.name}" is empty (0 bytes). Please choose a valid PDF file.`,
    };
  }

  if (file.size > MAX_HARD_PDF_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 250 MB browser safety limit. Please split or compress the file first.`,
    };
  }

  const lowerName = file.name.toLowerCase();
  const hasPdfExt = lowerName.endsWith(".pdf");
  const hasPdfMime =
    !file.type ||
    file.type === "application/pdf" ||
    file.type === "application/x-pdf" ||
    file.type === "application/octet-stream";

  if (!hasPdfExt && !hasPdfMime) {
    return {
      valid: false,
      error: `"${file.name}" does not appear to be a PDF file (${file.type || "unknown type"}). Please select a .pdf document.`,
    };
  }

  try {
    const headerSlice = await file.slice(0, 1024).arrayBuffer();
    const headerBytes = new Uint8Array(headerSlice);
    if (!hasPdfMagicSignature(headerBytes)) {
      return {
        valid: false,
        error: `"${file.name}" does not have a valid %PDF- file signature. The file may be corrupted or renamed from another format.`,
      };
    }
  } catch {
    return {
      valid: false,
      error: `Could not read "${file.name}" from disk. Please try selecting the file again.`,
    };
  }

  if (file.size > MAX_RECOMMENDED_PDF_BYTES) {
    return {
      valid: true,
      warning: `"${file.name}" is larger than 100 MB. Processing runs locally in your browser and may take extra time depending on available memory.`,
    };
  }

  return { valid: true };
}

export function sanitizeOutputFilename(name: string, fallback = "output.pdf"): string {
  const cleaned = name
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, 180);
}

export function formatFriendlyPdfError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "");
  const lower = raw.toLowerCase();

  if (lower.includes("password") || lower.includes("encrypted") || lower.includes("passwordexception")) {
    return "This PDF is password-protected or encrypted. Please unlock it first or enter the authorized password.";
  }
  if (lower.includes("invalid pdf") || lower.includes("failed to parse") || lower.includes("no pdf header") || lower.includes("xref")) {
    return "This PDF appears corrupted or structurally invalid and could not be parsed safely.";
  }
  if (lower.includes("memory") || lower.includes("out of memory") || lower.includes("allocation")) {
    return "Your browser ran out of memory while processing this file. Try smaller page batches or a lower resolution.";
  }
  if (lower.includes("xfa")) {
    return "This PDF uses dynamic XFA forms, which are not supported by browser PDF engines.";
  }
  return raw || "An unexpected error occurred while processing the PDF.";
}

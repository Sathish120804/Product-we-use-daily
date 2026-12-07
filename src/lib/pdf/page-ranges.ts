export interface ParsedRangeResult {
  valid: boolean;
  pages: number[]; // 1-based unique sorted or ordered page numbers
  error?: string;
}

/**
 * Parses a page range string like "1-3, 5, 8-10" into 1-based page numbers.
 * Preserves user order if preserveOrder is true; otherwise returns sorted unique pages.
 */
export function parsePageRangeString(
  input: string,
  totalPages: number,
  options?: { preserveOrder?: boolean }
): ParsedRangeResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { valid: false, pages: [], error: "Please enter at least one page number or range (e.g. 1-3, 5)." };
  }
  if (totalPages < 1) {
    return { valid: false, pages: [], error: "The document has no pages." };
  }

  const parts = trimmed.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) {
    return { valid: false, pages: [], error: "Invalid page range format." };
  }

  const collected: number[] = [];
  const seen = new Set<number>();

  for (const part of parts) {
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < 1) {
        return { valid: false, pages: [], error: `Invalid range "${part}". Page numbers start at 1.` };
      }
      if (start > totalPages || end > totalPages) {
        return {
          valid: false,
          pages: [],
          error: `Range "${part}" exceeds the document's ${totalPages} pages.`,
        };
      }
      const step = start <= end ? 1 : -1;
      for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
        if (!seen.has(p)) {
          seen.add(p);
          collected.push(p);
        }
      }
      continue;
    }

    const singleMatch = part.match(/^(\d+)$/);
    if (singleMatch) {
      const page = Number(singleMatch[1]);
      if (!Number.isInteger(page) || page < 1) {
        return { valid: false, pages: [], error: `Invalid page number "${part}".` };
      }
      if (page > totalPages) {
        return {
          valid: false,
          pages: [],
          error: `Page ${page} exceeds the document's ${totalPages} pages.`,
        };
      }
      if (!seen.has(page)) {
        seen.add(page);
        collected.push(page);
      }
      continue;
    }

    return {
      valid: false,
      pages: [],
      error: `Could not understand "${part}". Use numbers and ranges like "1-3, 5, 7-9".`,
    };
  }

  if (!options?.preserveOrder) {
    collected.sort((a, b) => a - b);
  }

  return { valid: true, pages: collected };
}

/**
 * Parses split groups like "1-3, 4-6, 7" where each comma-separated token becomes a separate output PDF.
 */
export function parseSplitGroups(
  input: string,
  totalPages: number
): { valid: boolean; groups: number[][]; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { valid: false, groups: [], error: "Enter comma-separated ranges such as 1-2, 3-5." };
  }

  const parts = trimmed.split(",").map((p) => p.trim()).filter(Boolean);
  const groups: number[][] = [];

  for (const part of parts) {
    const res = parsePageRangeString(part, totalPages, { preserveOrder: true });
    if (!res.valid) {
      return { valid: false, groups: [], error: res.error };
    }
    groups.push(res.pages);
  }

  return { valid: true, groups };
}

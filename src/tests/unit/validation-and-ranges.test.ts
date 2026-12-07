import { describe, expect, it } from "vitest";
import {
  extractPdfHeaderVersion,
  formatFriendlyPdfError,
  hasPdfMagicSignature,
  sanitizeOutputFilename,
} from "@/lib/file-validation/pdf-validation";
import { parsePageRangeString, parseSplitGroups } from "@/lib/pdf/page-ranges";
import { PDF_TOOLS } from "@/data/tools";
import { searchTools } from "@/lib/search/tool-search";

describe("File validation & security helpers", () => {
  it("validates %PDF- magic signature accurately", () => {
    const valid = new TextEncoder().encode("%PDF-1.7\n...");
    const leadingWhitespace = new TextEncoder().encode("   \n%PDF-2.0\n");
    const fakePdf = new TextEncoder().encode("PK\x03\x04not a pdf");
    const empty = new Uint8Array(0);

    expect(hasPdfMagicSignature(valid)).toBe(true);
    expect(hasPdfMagicSignature(leadingWhitespace)).toBe(true);
    expect(hasPdfMagicSignature(fakePdf)).toBe(false);
    expect(hasPdfMagicSignature(empty)).toBe(false);
    expect(extractPdfHeaderVersion(valid)).toBe("1.7");
    expect(extractPdfHeaderVersion(leadingWhitespace)).toBe("2.0");
  });

  it("sanitizes unsafe filenames against path traversal and invalid chars", () => {
    expect(sanitizeOutputFilename("../../etc/passwd?.pdf")).toBe(".._.._etc_passwd_.pdf");
    expect(sanitizeOutputFilename("   ")).toBe("output.pdf");
    expect(sanitizeOutputFilename('my:report*"2026".pdf')).toBe("my_report__2026_.pdf");
  });

  it("formats PDF errors into helpful user messages without leaking stack traces", () => {
    expect(formatFriendlyPdfError(new Error("PasswordException: No password given"))).toContain(
      "password-protected"
    );
    expect(formatFriendlyPdfError(new Error("Failed to parse PDF document"))).toContain("corrupted");
  });
});

describe("Page range parser", () => {
  it("parses valid ranges and deduplicates", () => {
    const res = parsePageRangeString("1-3, 5, 3, 7-8", 10);
    expect(res.valid).toBe(true);
    expect(res.pages).toEqual([1, 2, 3, 5, 7, 8]);
  });

  it("preserves reversed or custom order when requested", () => {
    const res = parsePageRangeString("5-3, 1", 6, { preserveOrder: true });
    expect(res.valid).toBe(true);
    expect(res.pages).toEqual([5, 4, 3, 1]);
  });

  it("rejects out-of-bounds and malformed ranges", () => {
    expect(parsePageRangeString("1-12", 5).valid).toBe(false);
    expect(parsePageRangeString("0, 2", 5).valid).toBe(false);
    expect(parsePageRangeString("abc", 5).valid).toBe(false);
    expect(parsePageRangeString("", 5).valid).toBe(false);
  });

  it("parses split groups cleanly", () => {
    const res = parseSplitGroups("1-2, 3-4, 5", 5);
    expect(res.valid).toBe(true);
    expect(res.groups).toEqual([[1, 2], [3, 4], [5]]);
  });
});

describe("Tool registry & search aliases", () => {
  it("contains all 55 unique PDF tool slugs and routes", () => {
    expect(PDF_TOOLS).toHaveLength(55);
    const slugs = new Set(PDF_TOOLS.map((t) => t.slug));
    const routes = new Set(PDF_TOOLS.map((t) => t.route));
    expect(slugs.size).toBe(55);
    expect(routes.size).toBe(55);
  });

  it("matches natural task search aliases", () => {
    const opts = { includeUnimplemented: true };
    expect(searchTools(PDF_TOOLS, "combine PDF", opts)[0]?.slug).toBe("pdf-merge");
    expect(searchTools(PDF_TOOLS, "reduce file size", opts)[0]?.slug).toBe("pdf-compress");
    const picSlugs = searchTools(PDF_TOOLS, "convert PDF to picture", opts).map((t) => t.slug);
    expect(picSlugs).toContain("pdf-to-images");
    expect(picSlugs).toContain("pdf-to-jpg");
    expect(picSlugs).toContain("pdf-to-png");
    expect(searchTools(PDF_TOOLS, "remove pages", opts)[0]?.slug).toBe("pdf-delete-pages");
    expect(searchTools(PDF_TOOLS, "sign document", opts)[0]?.slug).toBe("pdf-sign");
    expect(searchTools(PDF_TOOLS, "protect with password", opts)[0]?.slug).toBe("pdf-protect");
  });
});

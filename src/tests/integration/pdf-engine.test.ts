import { describe, expect, it } from "vitest";
import { PDFDocument } from "@cantoo/pdf-lib";
import { makeSamplePdf } from "@/tests/helpers/pdf-fixtures";
import {
  addMarginsToPdf,
  createBookletPdf,
  createNUpPdf,
  cropPdfPages,
  deletePagesFromPdf,
  duplicatePdfPages,
  extractOddOrEvenPdfPages,
  extractPagesFromPdf,
  interleaveFrontAndBackPdfs,
  mergePdfs,
  organizePdfPages,
  reorderPdfPages,
  resizePdfPages,
  reversePdfPages,
  rotatePdfPages,
  splitPdfIntoGroups,
} from "@/lib/pdf/pdf-ops-org";
import {
  addBatesNumberingToPdf,
  addDateToPdf,
  addHeaderFooterToPdf,
  addPageNumbersToPdf,
  addWatermarkToPdf,
  changePdfPassword,
  flattenPdfForm,
  inspectPdfComplete,
  protectPdfWithPassword,
  removePdfMetadata,
  restrictPdfPermissions,
  unlockPdfWithPassword,
} from "@/lib/pdf/pdf-ops-sec-meta";
import { compressPdfWithMuPdf, loadMuPdf, redactPdfWithMuPdf } from "@/lib/pdf/mupdf-client";

describe("PDF Organization & Layout Engine", () => {
  it("merges, splits, extracts, deletes, reorders, rotates, duplicates, and reverses PDFs", async () => {
    const pdfA = await makeSamplePdf({ pageCount: 2 });
    const pdfB = await makeSamplePdf({ pageCount: 3 });

    const merged = await mergePdfs([pdfA, pdfB]);
    expect(merged.pageCount).toBe(5);
    expect((await PDFDocument.load(merged.bytes)).getPageCount()).toBe(5);

    const splits = await splitPdfIntoGroups(merged.bytes, [[1, 2], [3, 4, 5]]);
    expect(splits).toHaveLength(2);
    expect(splits[0].pageCount).toBe(2);
    expect(splits[1].pageCount).toBe(3);

    const extracted = await extractPagesFromPdf(merged.bytes, [2, 4]);
    expect(extracted.pageCount).toBe(2);

    const deleted = await deletePagesFromPdf(merged.bytes, [1, 5]);
    expect(deleted.pageCount).toBe(3);

    await expect(deletePagesFromPdf(pdfA, [1, 2])).rejects.toThrow(/At least 1 page/i);

    const reordered = await reorderPdfPages(merged.bytes, [5, 4, 3, 2, 1]);
    expect(reordered.pageCount).toBe(5);

    const rotated = await rotatePdfPages(pdfA, { 0: 90, 1: 180 });
    const rotDoc = await PDFDocument.load(rotated.bytes);
    expect(rotDoc.getPage(0).getRotation().angle).toBe(90);
    expect(rotDoc.getPage(1).getRotation().angle).toBe(180);

    const duped = await duplicatePdfPages(pdfA, { 1: 3, 2: 1 }, "adjacent");
    expect(duped.pageCount).toBe(4);

    const reversed = await reversePdfPages(pdfB);
    expect(reversed.pageCount).toBe(3);

    const organized = await organizePdfPages(pdfA, [
      { sourcePageIndex: 1, rotateDelta: 90 },
      { blank: true },
      { sourcePageIndex: 0 },
    ]);
    expect(organized.pageCount).toBe(3);
  });

  it("interleaves front/back scans, odd/even, N-up, booklet, crop, resize, and margins", async () => {
    const front = await makeSamplePdf({ pageCount: 3 });
    const back = await makeSamplePdf({ pageCount: 3 });

    const interleaved = await interleaveFrontAndBackPdfs(front, back, true);
    expect(interleaved.pageCount).toBe(6);

    const odd = await extractOddOrEvenPdfPages(interleaved.bytes, "odd");
    const even = await extractOddOrEvenPdfPages(interleaved.bytes, "even");
    expect(odd.pageCount).toBe(3);
    expect(even.pageCount).toBe(3);

    const nup = await createNUpPdf(interleaved.bytes, {
      pagesPerSheet: 4,
      paperSize: "A4",
      orientation: "portrait",
      drawBorders: true,
    });
    expect(nup.pageCount).toBe(2);

    const booklet = await createBookletPdf(interleaved.bytes, { paperSize: "A4" });
    expect(booklet.paddedBlanks).toBe(2); // 6 pages padded to 8
    expect(booklet.pageCount).toBe(4); // 8 slots = 4 half-sheets

    const cropped = await cropPdfPages(front, { top: 20, right: 20, bottom: 20, left: 20 });
    const croppedDoc = await PDFDocument.load(cropped.bytes);
    expect(croppedDoc.getPage(0).getCropBox().width).toBe(555);

    const resized = await resizePdfPages(front, { widthPt: 612, heightPt: 792 });
    const resizedDoc = await PDFDocument.load(resized.bytes);
    expect(Math.round(resizedDoc.getPage(0).getSize().width)).toBe(612);

    const margined = await addMarginsToPdf(front, { top: 10, right: 20, bottom: 10, left: 20 });
    const marginedDoc = await PDFDocument.load(margined.bytes);
    expect(Math.round(marginedDoc.getPage(0).getSize().width)).toBe(635);
  });
});

describe("PDF Security, Metadata, Annotations & MuPDF WASM", () => {
  it("applies watermarks, page numbers, headers/footers, dates, Bates, and flattens forms", async () => {
    const formPdf = await makeSamplePdf({ pageCount: 2, withForm: true });

    const wm = await addWatermarkToPdf(formPdf, {
      mode: "text",
      text: "DRAFT",
      position: "diagonal",
    });
    expect(wm.pageCount).toBe(2);

    const numbered = await addPageNumbersToPdf(wm.bytes, {
      position: "bottom-center",
      template: "Page {page} of {total}",
    });
    expect(numbered.pageCount).toBe(2);

    const hf = await addHeaderFooterToPdf(numbered.bytes, {
      headerLeft: "Confidential",
      footerRight: "Page {page}",
    });
    expect(hf.pageCount).toBe(2);

    const dated = await addDateToPdf(hf.bytes, {
      dateText: "2026-12-07",
      placementMode: "preset",
      preset: "top-right",
    });
    expect(dated.pageCount).toBe(2);

    const bates = await addBatesNumberingToPdf(dated.bytes, {
      prefix: "EXH-",
      startNumber: 1,
      digits: 4,
      position: "bottom-right",
    });
    expect(bates.lastBates).toBe("EXH-0002");

    const flattened = await flattenPdfForm(bates.bytes);
    expect(flattened.flattenedFieldCount).toBe(2);
    const reloaded = await PDFDocument.load(flattened.bytes);
    expect(reloaded.getForm().getFields()).toHaveLength(0);
  });

  it("inspects metadata & structure and scrubs both Info dict and XMP stream", async () => {
    const richPdf = await makeSamplePdf({
      pageCount: 2,
      withMetadata: true,
      withXmp: true,
      withForm: true,
    });

    const report = await inspectPdfComplete(richPdf);
    expect(report.pageCount).toBe(2);
    expect(report.metadata.author).toBe("Sathish A");
    expect(report.hasXmpMetadata).toBe(true);
    expect(report.pdfaHint).toBe("PDF/A-1b");
    expect(report.formFieldCount).toBe(2);
    expect(report.pages[0].paperMatch).toBe("A4");

    const scrubbed = await removePdfMetadata(richPdf);
    const postReport = await inspectPdfComplete(scrubbed.bytes);
    expect(postReport.metadata.author).toBe("");
    expect(postReport.metadata.title).toBe("");
    expect(postReport.hasXmpMetadata).toBe(false);
  });

  it("encrypts, rejects wrong password, unlocks, changes password, and sets permissions", async () => {
    const plain = await makeSamplePdf({ pageCount: 2 });

    const protectedPdf = await protectPdfWithPassword(plain, {
      userPassword: "secret-user",
      ownerPassword: "secret-owner",
    });
    // Opening without password must fail
    await expect(PDFDocument.load(protectedPdf.bytes)).rejects.toThrow();

    // Unlocking with wrong password must fail
    await expect(unlockPdfWithPassword(protectedPdf.bytes, "wrong")).rejects.toThrow();

    // Unlocking with valid password succeeds and removes encryption
    const unlocked = await unlockPdfWithPassword(protectedPdf.bytes, "secret-user");
    const unlockedDoc = await PDFDocument.load(unlocked.bytes);
    expect(unlockedDoc.getPageCount()).toBe(2);
    expect(unlockedDoc.isEncrypted).toBe(false);

    // Change password
    const reprotected = await changePdfPassword(protectedPdf.bytes, "secret-user", "new-pass");
    await expect(unlockPdfWithPassword(reprotected.bytes, "secret-user")).rejects.toThrow();
    const unlockedNew = await unlockPdfWithPassword(reprotected.bytes, "new-pass");
    expect(unlockedNew.pageCount).toBe(2);

    // Restrict permissions
    const restricted = await restrictPdfPermissions(plain, {
      ownerPassword: "admin-only",
      permissions: { printing: false, copying: false, modifying: false },
    });
    expect(restricted.pageCount).toBe(2);
  });

  it("performs genuine redaction and compression via MuPDF WASM", async () => {
    const sample = await makeSamplePdf({ pageCount: 1, withText: true });

    const compressed = await compressPdfWithMuPdf(sample, "lossless");
    expect(compressed.byteLength).toBeGreaterThan(0);

    // Redact the word "Confidential" using MuPDF search-term redaction
    const redacted = await redactPdfWithMuPdf(sample, {
      boxes: [],
      searchTerms: ["Confidential", "12345"],
      blackBoxes: true,
    });
    expect(redacted.redactionCount).toBeGreaterThanOrEqual(2);

    // Reopen with MuPDF and verify the underlying text is genuinely gone
    const mupdf = await loadMuPdf();
    const doc = mupdf.Document.openDocument(redacted.bytes, "application/pdf");
    const page = doc.loadPage(0);
    const extracted = page.toStructuredText("").asText();
    page.destroy();
    doc.destroy();

    expect(extracted).not.toContain("Confidential");
    expect(extracted).not.toContain("12345");
    expect(extracted).toContain("Body paragraph");
  });
});

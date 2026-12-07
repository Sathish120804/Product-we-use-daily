export type CompressionLevel = "lossless" | "balanced" | "maximum";

export interface RedactionBox {
  pageIndex: number; // 0-based
  /** Coordinates in PDF points where origin (0,0) is top-left of the page */
  x: number;
  y: number;
  width: number;
  height: number;
}

let mupdfModulePromise: Promise<typeof import("mupdf")> | null = null;

export async function loadMuPdf() {
  if (!mupdfModulePromise) {
    if (typeof window !== "undefined") {
      (globalThis as Record<string, unknown>)["$libmupdf_wasm_Module"] = {
        locateFile: (path: string) => `/workers/${path}`,
      };
    }
    mupdfModulePromise = import("mupdf");
  }
  return mupdfModulePromise;
}

/**
 * Compresses a PDF using MuPDF WASM object deduplication and stream compression.
 * For "balanced" or "maximum" modes, if the PDF remains larger or equal and rasterization
 * is requested, embedded/rendered pages can be downsampled to JPEG-compressed PDF pages.
 */
export async function compressPdfWithMuPdf(
  bytes: Uint8Array,
  level: CompressionLevel,
  onProgress?: (pct: number) => void
): Promise<Uint8Array> {
  const mupdf = await loadMuPdf();
  onProgress?.(15);

  const doc = mupdf.Document.openDocument(bytes, "application/pdf");
  const pdfDoc = doc.asPDF();
  if (!pdfDoc) {
    throw new Error("The uploaded file could not be opened as a PDF document.");
  }

  try {
    if (pdfDoc.needsPassword()) {
      throw new Error("This PDF is password-protected. Please unlock it before compressing.");
    }

    onProgress?.(40);
    // Clean, deduplicate garbage objects, subset fonts, compress streams/images
    try {
      pdfDoc.subsetFonts();
    } catch {
      // Some PDFs don't allow font subsetting cleanly; continue with stream compression
    }

    const saveOpts =
      level === "lossless"
        ? "compress,garbage=deduplicate,clean"
        : "compress,compress-images,compress-fonts,garbage=deduplicate,clean";

    const buf = pdfDoc.saveToBuffer(saveOpts);
    const compressedBytes = new Uint8Array(buf.asUint8Array());
    buf.destroy();
    onProgress?.(75);

    if (level === "lossless") {
      onProgress?.(100);
      return compressedBytes.byteLength < bytes.byteLength ? compressedBytes : bytes;
    }

    // For balanced or maximum compression, if structural optimization saved < 10%,
    // downsample pages via pixmap JPEG compression at target DPI/quality.
    if (compressedBytes.byteLength < bytes.byteLength * 0.85) {
      onProgress?.(100);
      return compressedBytes;
    }

    const scale = level === "maximum" ? 1.25 : 1.75; // ~90 DPI vs ~126 DPI
    const jpegQuality = level === "maximum" ? 58 : 76;
    const outDoc = new mupdf.PDFDocument();

    try {
      const pageCount = pdfDoc.countPages();
      for (let i = 0; i < pageCount; i++) {
        const page = pdfDoc.loadPage(i);
        const bounds = page.getBounds(); // [x0, y0, x1, y1]
        const width = bounds[2] - bounds[0];
        const height = bounds[3] - bounds[1];

        const pixmap = page.toPixmap(
          mupdf.Matrix.scale(scale, scale),
          mupdf.ColorSpace.DeviceRGB,
          false,
          true
        );
        const jpegBytes = pixmap.asJPEG(jpegQuality);
        const mupdfImg = new mupdf.Image(jpegBytes);
        const imgObj = outDoc.addImage(mupdfImg);
        const pageDict = outDoc.addPage(
          [0, 0, width, height],
          0,
          { XObject: { Im0: imgObj } },
          `q ${width} 0 0 ${height} 0 0 cm /Im0 Do Q`
        );
        outDoc.insertPage(-1, pageDict);

        pixmap.destroy();
        page.destroy();
        onProgress?.(75 + Math.round(((i + 1) / pageCount) * 20));
      }

      const outBuf = outDoc.saveToBuffer("compress,garbage=deduplicate");
      const rasterCompressed = new Uint8Array(outBuf.asUint8Array());
      outBuf.destroy();
      onProgress?.(100);

      // Return whichever is genuinely smaller
      const best =
        rasterCompressed.byteLength < compressedBytes.byteLength
          ? rasterCompressed
          : compressedBytes;
      return best.byteLength < bytes.byteLength ? best : bytes;
    } finally {
      outDoc.destroy();
    }
  } finally {
    pdfDoc.destroy();
  }
}

/**
 * Genuine PDF redaction using MuPDF WASM `applyRedactions()`.
 * Permanently removes underlying text, vector graphics, and image pixels under each redaction rectangle.
 */
export async function redactPdfWithMuPdf(
  bytes: Uint8Array,
  options: {
    boxes: RedactionBox[];
    searchTerms?: string[];
    blackBoxes?: boolean;
  },
  onProgress?: (pct: number) => void
): Promise<{ bytes: Uint8Array; redactionCount: number }> {
  const mupdf = await loadMuPdf();
  const doc = mupdf.Document.openDocument(bytes, "application/pdf");
  const pdfDoc = doc.asPDF();
  if (!pdfDoc) {
    throw new Error("Could not open PDF document for redaction.");
  }

  try {
    if (pdfDoc.needsPassword()) {
      throw new Error("This PDF is password-protected. Please unlock it before redacting.");
    }

    const pageCount = pdfDoc.countPages();
    let redactionCount = 0;
    const blackBoxes = options.blackBoxes ?? true;
    const terms = (options.searchTerms || []).map((t) => t.trim()).filter(Boolean);

    for (let i = 0; i < pageCount; i++) {
      const page = pdfDoc.loadPage(i) as import("mupdf").PDFPage;
      const bounds = page.getBounds(); // [x0, y0, x1, y1]
      const pageBoxes = options.boxes.filter((b) => b.pageIndex === i);
      let pageHasRedaction = false;

      // 1. Add user-drawn redaction rectangles (top-left UI coords -> MuPDF top-left page coords)
      for (const box of pageBoxes) {
        const annot = page.createAnnotation("Redact");
        const x0 = bounds[0] + box.x;
        const y0 = bounds[1] + box.y;
        const x1 = x0 + box.width;
        const y1 = y0 + box.height;
        annot.setRect([x0, y0, x1, y1]);
        annot.update();
        pageHasRedaction = true;
        redactionCount++;
      }

      // 2. Search for target terms on this page and create redaction annotations over matching quads
      if (terms.length > 0) {
        const stext = page.toStructuredText("");
        for (const term of terms) {
          const hits = stext.search(term, "");
          for (const quadList of hits) {
            if (quadList.length === 0) continue;
            const annot = page.createAnnotation("Redact");
            annot.setQuadPoints(quadList);
            annot.update();
            pageHasRedaction = true;
            redactionCount++;
          }
        }
        stext.destroy();
      }

      if (pageHasRedaction) {
        page.applyRedactions(
          blackBoxes,
          mupdf.PDFPage.REDACT_IMAGE_PIXELS,
          mupdf.PDFPage.REDACT_LINE_ART_REMOVE_IF_COVERED,
          mupdf.PDFPage.REDACT_TEXT_REMOVE
        );
      }

      page.destroy();
      onProgress?.(Math.round(((i + 1) / pageCount) * 90));
    }

    if (redactionCount === 0) {
      throw new Error("No redaction areas or matching text terms were found to redact.");
    }

    const outBuf = pdfDoc.saveToBuffer("compress,garbage=deduplicate,clean");
    const resultBytes = new Uint8Array(outBuf.asUint8Array());
    outBuf.destroy();
    onProgress?.(100);

    return { bytes: resultBytes, redactionCount };
  } finally {
    pdfDoc.destroy();
  }
}

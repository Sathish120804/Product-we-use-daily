import { PDFDocument, degrees, PageSizes } from "@cantoo/pdf-lib";

export const PAPER_SIZES: Record<string, [number, number]> = {
  A4: PageSizes.A4,
  A3: PageSizes.A3,
  A5: PageSizes.A5,
  Letter: PageSizes.Letter,
  Legal: PageSizes.Legal,
};

export async function getPdfPageCount(bytes: Uint8Array, password?: string): Promise<number> {
  const doc = await PDFDocument.load(bytes, { password });
  return doc.getPageCount();
}

export async function mergePdfs(
  buffers: Uint8Array[],
  onProgress?: (pct: number) => void
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (buffers.length < 2) {
    throw new Error("Please select at least 2 PDF files to merge.");
  }
  const merged = await PDFDocument.create();
  for (let i = 0; i < buffers.length; i++) {
    const src = await PDFDocument.load(buffers[i]);
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    for (const page of copied) {
      merged.addPage(page);
    }
    onProgress?.(Math.round(((i + 1) / buffers.length) * 95));
  }
  const out = await merged.save();
  onProgress?.(100);
  return { bytes: new Uint8Array(out), pageCount: merged.getPageCount() };
}

export async function extractPagesFromPdf(
  bytes: Uint8Array,
  oneBasedPages: number[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(bytes);
  const total = src.getPageCount();
  const validIndices = oneBasedPages
    .map((p) => p - 1)
    .filter((idx) => idx >= 0 && idx < total);

  if (validIndices.length === 0) {
    throw new Error("No valid pages were selected for extraction.");
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(src, validIndices);
  for (const page of copied) {
    outDoc.addPage(page);
  }
  const saved = await outDoc.save();
  return { bytes: new Uint8Array(saved), pageCount: outDoc.getPageCount() };
}

export async function splitPdfIntoGroups(
  bytes: Uint8Array,
  groups: number[][],
  onProgress?: (pct: number) => void
): Promise<Array<{ bytes: Uint8Array; pageNumbers: number[]; pageCount: number }>> {
  const src = await PDFDocument.load(bytes);
  const total = src.getPageCount();
  const results: Array<{ bytes: Uint8Array; pageNumbers: number[]; pageCount: number }> = [];

  for (let i = 0; i < groups.length; i++) {
    const pageNums = groups[i];
    const indices = pageNums.map((p) => p - 1).filter((idx) => idx >= 0 && idx < total);
    if (indices.length === 0) continue;

    const part = await PDFDocument.create();
    const copied = await part.copyPages(src, indices);
    for (const page of copied) {
      part.addPage(page);
    }
    results.push({
      bytes: new Uint8Array(await part.save()),
      pageNumbers: pageNums,
      pageCount: part.getPageCount(),
    });
    onProgress?.(Math.round(((i + 1) / groups.length) * 100));
  }

  if (results.length === 0) {
    throw new Error("No valid page groups were produced.");
  }
  return results;
}

export async function deletePagesFromPdf(
  bytes: Uint8Array,
  pagesToDeleteOneBased: number[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(bytes);
  const total = src.getPageCount();
  const removeSet = new Set(pagesToDeleteOneBased);
  const keepPages: number[] = [];
  for (let p = 1; p <= total; p++) {
    if (!removeSet.has(p)) keepPages.push(p);
  }
  if (keepPages.length === 0) {
    throw new Error("Cannot delete every page. At least 1 page must remain in the PDF.");
  }
  return extractPagesFromPdf(bytes, keepPages);
}

export async function reorderPdfPages(
  bytes: Uint8Array,
  newOrderOneBased: number[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  return extractPagesFromPdf(bytes, newOrderOneBased);
}

export async function rotatePdfPages(
  bytes: Uint8Array,
  rotationsByZeroIndex: Record<number, number>
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await PDFDocument.load(bytes);
  const count = doc.getPageCount();
  for (let i = 0; i < count; i++) {
    const delta = rotationsByZeroIndex[i] ?? 0;
    if (delta !== 0) {
      const page = doc.getPage(i);
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + delta) % 360));
    }
  }
  return { bytes: new Uint8Array(await doc.save()), pageCount: count };
}

export async function duplicatePdfPages(
  bytes: Uint8Array,
  copyCountsByOneBasedPage: Record<number, number>,
  mode: "adjacent" | "append" = "adjacent"
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(bytes);
  const total = src.getPageCount();
  const sequence: number[] = [];

  if (mode === "adjacent") {
    for (let p = 1; p <= total; p++) {
      const copies = Math.min(Math.max(copyCountsByOneBasedPage[p] ?? 1, 1), 50);
      for (let c = 0; c < copies; c++) {
        sequence.push(p);
      }
    }
  } else {
    for (let p = 1; p <= total; p++) sequence.push(p);
    for (let p = 1; p <= total; p++) {
      const extra = Math.min(Math.max((copyCountsByOneBasedPage[p] ?? 1) - 1, 0), 50);
      for (let c = 0; c < extra; c++) {
        sequence.push(p);
      }
    }
  }

  return extractPagesFromPdf(bytes, sequence);
}

export async function reversePdfPages(
  bytes: Uint8Array
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(bytes);
  const total = src.getPageCount();
  const reversed = Array.from({ length: total }, (_, idx) => total - idx);
  return extractPagesFromPdf(bytes, reversed);
}

export interface OrganizerPageAction {
  sourcePageIndex?: number; // 0-based
  rotateDelta?: number;
  blank?: boolean;
  referenceSize?: [number, number];
}

export async function organizePdfPages(
  bytes: Uint8Array,
  actions: OrganizerPageAction[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (actions.length === 0) {
    throw new Error("At least one page must remain in the organized PDF.");
  }
  const src = await PDFDocument.load(bytes);
  const out = await PDFDocument.create();

  for (const act of actions) {
    if (act.blank) {
      const [w, h] = act.referenceSize || PageSizes.A4;
      out.addPage([w, h]);
      continue;
    }
    if (typeof act.sourcePageIndex === "number") {
      const [copied] = await out.copyPages(src, [act.sourcePageIndex]);
      if (act.rotateDelta) {
        const curr = copied.getRotation().angle;
        copied.setRotation(degrees((curr + act.rotateDelta) % 360));
      }
      out.addPage(copied);
    }
  }

  return { bytes: new Uint8Array(await out.save()), pageCount: out.getPageCount() };
}

export async function interleaveFrontAndBackPdfs(
  frontBytes: Uint8Array,
  backBytes: Uint8Array,
  reverseBack = true
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const frontDoc = await PDFDocument.load(frontBytes);
  const backDoc = await PDFDocument.load(backBytes);
  const out = await PDFDocument.create();

  const frontIndices = frontDoc.getPageIndices();
  const rawBackIndices = backDoc.getPageIndices();
  const backIndices = reverseBack ? [...rawBackIndices].reverse() : rawBackIndices;

  const maxLen = Math.max(frontIndices.length, backIndices.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < frontIndices.length) {
      const [fPage] = await out.copyPages(frontDoc, [frontIndices[i]]);
      out.addPage(fPage);
    }
    if (i < backIndices.length) {
      const [bPage] = await out.copyPages(backDoc, [backIndices[i]]);
      out.addPage(bPage);
    }
  }

  return { bytes: new Uint8Array(await out.save()), pageCount: out.getPageCount() };
}

export async function extractOddOrEvenPdfPages(
  bytes: Uint8Array,
  parity: "odd" | "even"
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(bytes);
  const total = src.getPageCount();
  const selected: number[] = [];
  for (let p = 1; p <= total; p++) {
    if (parity === "odd" && p % 2 === 1) selected.push(p);
    if (parity === "even" && p % 2 === 0) selected.push(p);
  }
  if (selected.length === 0) {
    throw new Error(
      parity === "even"
        ? "This PDF only has 1 page, so there are no even pages to extract."
        : "No odd pages found."
    );
  }
  return extractPagesFromPdf(bytes, selected);
}

export async function createNUpPdf(
  bytes: Uint8Array,
  options: {
    pagesPerSheet: 2 | 4 | 6 | 9;
    paperSize: keyof typeof PAPER_SIZES;
    orientation: "portrait" | "landscape";
    marginPt?: number;
    drawBorders?: boolean;
  }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(bytes);
  const out = await PDFDocument.create();

  const baseSize = PAPER_SIZES[options.paperSize] || PageSizes.A4;
  const sheetW = options.orientation === "landscape" ? Math.max(...baseSize) : Math.min(...baseSize);
  const sheetH = options.orientation === "landscape" ? Math.min(...baseSize) : Math.max(...baseSize);

  const gridMap: Record<2 | 4 | 6 | 9, [number, number]> = {
    2: options.orientation === "landscape" ? [2, 1] : [1, 2],
    4: [2, 2],
    6: options.orientation === "landscape" ? [3, 2] : [2, 3],
    9: [3, 3],
  };

  const [cols, rows] = gridMap[options.pagesPerSheet];
  const margin = options.marginPt ?? 18;
  const gap = 10;
  const cellW = (sheetW - margin * 2 - gap * (cols - 1)) / cols;
  const cellH = (sheetH - margin * 2 - gap * (rows - 1)) / rows;

  const srcPages = src.getPages();
  const embedded = await out.embedPages(srcPages);

  for (let start = 0; start < embedded.length; start += options.pagesPerSheet) {
    const sheet = out.addPage([sheetW, sheetH]);
    for (let slot = 0; slot < options.pagesPerSheet; slot++) {
      const item = embedded[start + slot];
      if (!item) break;

      const col = slot % cols;
      const rowFromTop = Math.floor(slot / cols);
      const cellX = margin + col * (cellW + gap);
      const cellY = sheetH - margin - (rowFromTop + 1) * cellH - rowFromTop * gap;

      const scale = Math.min(cellW / item.width, cellH / item.height);
      const drawW = item.width * scale;
      const drawH = item.height * scale;
      const drawX = cellX + (cellW - drawW) / 2;
      const drawY = cellY + (cellH - drawH) / 2;

      sheet.drawPage(item, { x: drawX, y: drawY, width: drawW, height: drawH });

      if (options.drawBorders) {
        sheet.drawRectangle({
          x: cellX,
          y: cellY,
          width: cellW,
          height: cellH,
          borderWidth: 0.5,
          opacity: 0,
          borderOpacity: 0.35,
        });
      }
    }
  }

  return { bytes: new Uint8Array(await out.save()), pageCount: out.getPageCount() };
}

export async function createBookletPdf(
  bytes: Uint8Array,
  options: {
    paperSize: keyof typeof PAPER_SIZES;
  }
): Promise<{ bytes: Uint8Array; pageCount: number; paddedBlanks: number }> {
  const src = await PDFDocument.load(bytes);
  const srcPages = src.getPages();
  const originalCount = srcPages.length;
  const totalSlots = Math.ceil(originalCount / 4) * 4;
  const paddedBlanks = totalSlots - originalCount;

  const out = await PDFDocument.create();
  const embedded = await out.embedPages(srcPages);

  const baseSize = PAPER_SIZES[options.paperSize] || PageSizes.A4;
  const sheetW = Math.max(...baseSize); // Landscape sheet for 2-up folded booklet
  const sheetH = Math.min(...baseSize);
  const halfW = sheetW / 2;

  const drawSlot = (
    sheet: ReturnType<PDFDocument["addPage"]>,
    oneBasedPage: number,
    isRightHalf: boolean
  ) => {
    if (oneBasedPage > originalCount) return; // Padded blank page
    const item = embedded[oneBasedPage - 1];
    if (!item) return;

    const padding = 12;
    const availW = halfW - padding * 2;
    const availH = sheetH - padding * 2;
    const scale = Math.min(availW / item.width, availH / item.height);
    const drawW = item.width * scale;
    const drawH = item.height * scale;
    const baseX = isRightHalf ? halfW : 0;
    const x = baseX + (halfW - drawW) / 2;
    const y = (sheetH - drawH) / 2;

    sheet.drawPage(item, { x, y, width: drawW, height: drawH });
  };

  // Saddle-stitch imposition sequence
  let left = 1;
  let right = totalSlots;
  let front = true;
  while (left < right) {
    const sheet = out.addPage([sheetW, sheetH]);
    if (front) {
      drawSlot(sheet, right, false);
      drawSlot(sheet, left, true);
    } else {
      drawSlot(sheet, left, false);
      drawSlot(sheet, right, true);
    }
    left++;
    right--;
    front = !front;
  }

  return {
    bytes: new Uint8Array(await out.save()),
    pageCount: out.getPageCount(),
    paddedBlanks,
  };
}

export async function cropPdfPages(
  bytes: Uint8Array,
  insetsPt: { top: number; right: number; bottom: number; left: number },
  targetPagesOneBased?: number[],
  applyToMediaBox = false
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await PDFDocument.load(bytes);
  const count = doc.getPageCount();
  const targetSet = targetPagesOneBased ? new Set(targetPagesOneBased) : null;

  for (let i = 0; i < count; i++) {
    if (targetSet && !targetSet.has(i + 1)) continue;
    const page = doc.getPage(i);
    const box = page.getCropBox();
    const newX = box.x + insetsPt.left;
    const newY = box.y + insetsPt.bottom;
    const newW = box.width - insetsPt.left - insetsPt.right;
    const newH = box.height - insetsPt.top - insetsPt.bottom;

    if (newW <= 10 || newH <= 10) {
      throw new Error(`Crop margins on page ${i + 1} are too large and leave almost no visible area.`);
    }

    page.setCropBox(newX, newY, newW, newH);
    if (applyToMediaBox) {
      page.setMediaBox(newX, newY, newW, newH);
    }
  }

  return { bytes: new Uint8Array(await doc.save()), pageCount: count };
}

export async function resizePdfPages(
  bytes: Uint8Array,
  options: {
    widthPt: number;
    heightPt: number;
    fitMode?: "contain" | "stretch";
    targetPagesOneBased?: number[];
  }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(bytes);
  const out = await PDFDocument.create();
  const count = src.getPageCount();
  const targetSet = options.targetPagesOneBased ? new Set(options.targetPagesOneBased) : null;

  for (let i = 0; i < count; i++) {
    const srcPage = src.getPage(i);
    if (targetSet && !targetSet.has(i + 1)) {
      const [copied] = await out.copyPages(src, [i]);
      out.addPage(copied);
      continue;
    }

    const [embedded] = await out.embedPages([srcPage]);
    const newPage = out.addPage([options.widthPt, options.heightPt]);

    if (options.fitMode === "stretch") {
      newPage.drawPage(embedded, {
        x: 0,
        y: 0,
        width: options.widthPt,
        height: options.heightPt,
      });
    } else {
      const scale = Math.min(options.widthPt / embedded.width, options.heightPt / embedded.height);
      const drawW = embedded.width * scale;
      const drawH = embedded.height * scale;
      newPage.drawPage(embedded, {
        x: (options.widthPt - drawW) / 2,
        y: (options.heightPt - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  return { bytes: new Uint8Array(await out.save()), pageCount: out.getPageCount() };
}

export async function addMarginsToPdf(
  bytes: Uint8Array,
  marginsPt: { top: number; right: number; bottom: number; left: number },
  targetPagesOneBased?: number[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(bytes);
  const out = await PDFDocument.create();
  const count = src.getPageCount();
  const targetSet = targetPagesOneBased ? new Set(targetPagesOneBased) : null;

  for (let i = 0; i < count; i++) {
    const srcPage = src.getPage(i);
    if (targetSet && !targetSet.has(i + 1)) {
      const [copied] = await out.copyPages(src, [i]);
      out.addPage(copied);
      continue;
    }

    const [embedded] = await out.embedPages([srcPage]);
    const newW = embedded.width + marginsPt.left + marginsPt.right;
    const newH = embedded.height + marginsPt.top + marginsPt.bottom;
    const newPage = out.addPage([newW, newH]);
    newPage.drawPage(embedded, {
      x: marginsPt.left,
      y: marginsPt.bottom,
      width: embedded.width,
      height: embedded.height,
    });
  }

  return { bytes: new Uint8Array(await out.save()), pageCount: out.getPageCount() };
}

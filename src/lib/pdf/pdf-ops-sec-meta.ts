import {
  PDFArray,
  PDFCheckBox,
  PDFDict,
  PDFDocument,
  PDFDropdown,
  PDFName,
  PDFOptionList,
  PDFRadioGroup,
  PDFRawStream,
  PDFRef,
  PDFStream,
  PDFTextField,
  StandardFonts,
  degrees,
  rgb,
} from "@cantoo/pdf-lib";
import { extractPdfHeaderVersion } from "@/lib/file-validation/pdf-validation";
import { PAPER_SIZES } from "./pdf-ops-org";

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return { r: r || 0, g: g || 0, b: b || 0 };
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) return { r: 0.1, g: 0.1, b: 0.1 };
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

export async function addWatermarkToPdf(
  bytes: Uint8Array,
  options: {
    mode: "text" | "image";
    text?: string;
    fontSize?: number;
    colorHex?: string;
    opacity?: number;
    angleDeg?: number;
    position?: "center" | "diagonal" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
    imageBytes?: Uint8Array;
    imageType?: "png" | "jpg";
    imageScale?: number;
    targetPagesOneBased?: number[];
  }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const embeddedImg =
    options.mode === "image" && options.imageBytes
      ? options.imageType === "jpg"
        ? await doc.embedJpg(options.imageBytes)
        : await doc.embedPng(options.imageBytes)
      : null;

  const count = doc.getPageCount();
  const targetSet = options.targetPagesOneBased ? new Set(options.targetPagesOneBased) : null;
  const opacity = options.opacity ?? 0.25;
  const colorParts = hexToRgb(options.colorHex || "#4f46e5");
  const color = rgb(colorParts.r, colorParts.g, colorParts.b);

  for (let i = 0; i < count; i++) {
    if (targetSet && !targetSet.has(i + 1)) continue;
    const page = doc.getPage(i);
    const { width, height } = page.getSize();

    if (options.mode === "image" && embeddedImg) {
      const scale = options.imageScale ?? 0.35;
      const drawW = embeddedImg.width * scale;
      const drawH = embeddedImg.height * scale;
      let x = (width - drawW) / 2;
      let y = (height - drawH) / 2;
      const pad = 28;
      if (options.position === "top-left") {
        x = pad;
        y = height - drawH - pad;
      } else if (options.position === "top-right") {
        x = width - drawW - pad;
        y = height - drawH - pad;
      } else if (options.position === "bottom-left") {
        x = pad;
        y = pad;
      } else if (options.position === "bottom-right") {
        x = width - drawW - pad;
        y = pad;
      }
      page.drawImage(embeddedImg, { x, y, width: drawW, height: drawH, opacity });
    } else {
      const text = options.text?.trim() || "CONFIDENTIAL";
      const size = options.fontSize ?? 44;
      const textW = font.widthOfTextAtSize(text, size);
      const textH = font.heightAtSize(size);
      const angle =
        typeof options.angleDeg === "number"
          ? options.angleDeg
          : options.position === "diagonal"
          ? 45
          : 0;

      let x = (width - textW) / 2;
      let y = (height - textH) / 2;
      const pad = 32;
      if (options.position === "top-left") {
        x = pad;
        y = height - textH - pad;
      } else if (options.position === "top-right") {
        x = width - textW - pad;
        y = height - textH - pad;
      } else if (options.position === "bottom-left") {
        x = pad;
        y = pad;
      } else if (options.position === "bottom-right") {
        x = width - textW - pad;
        y = pad;
      } else if (angle !== 0) {
        // Adjust anchor around center for rotated diagonal watermark
        const rad = (angle * Math.PI) / 180;
        x = width / 2 - (textW / 2) * Math.cos(rad) + (textH / 2) * Math.sin(rad);
        y = height / 2 - (textW / 2) * Math.sin(rad) - (textH / 2) * Math.cos(rad);
      }

      page.drawText(text, {
        x,
        y,
        size,
        font,
        color,
        opacity,
        rotate: degrees(angle),
      });
    }
  }

  return { bytes: new Uint8Array(await doc.save()), pageCount: count };
}

export async function addPageNumbersToPdf(
  bytes: Uint8Array,
  options: {
    position: "bottom-center" | "bottom-left" | "bottom-right" | "top-center" | "top-left" | "top-right";
    template?: string; // e.g. "Page {page} of {total}" or "{page}"
    startNumber?: number;
    skipFirstPage?: boolean;
    fontSize?: number;
    marginPt?: number;
    colorHex?: string;
  }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const total = doc.getPageCount();
  const startNum = options.startNumber ?? 1;
  const size = options.fontSize ?? 11;
  const margin = options.marginPt ?? 24;
  const c = hexToRgb(options.colorHex || "#334155");
  const color = rgb(c.r, c.g, c.b);
  const template = options.template || "Page {page} of {total}";

  for (let i = 0; i < total; i++) {
    if (options.skipFirstPage && i === 0) continue;
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const displayNum = startNum + (options.skipFirstPage ? i - 1 : i);
    const totalDisplay = options.skipFirstPage ? Math.max(1, total - 1) : total;
    const label = template
      .replace(/\{page\}/g, String(displayNum))
      .replace(/\{total\}/g, String(totalDisplay));

    const textW = font.widthOfTextAtSize(label, size);
    const isTop = options.position.startsWith("top");
    const y = isTop ? height - margin : margin;

    let x = (width - textW) / 2;
    if (options.position.endsWith("left")) x = margin;
    else if (options.position.endsWith("right")) x = width - textW - margin;

    page.drawText(label, { x, y, size, font, color });
  }

  return { bytes: new Uint8Array(await doc.save()), pageCount: total };
}

export async function addHeaderFooterToPdf(
  bytes: Uint8Array,
  options: {
    headerLeft?: string;
    headerCenter?: string;
    headerRight?: string;
    footerLeft?: string;
    footerCenter?: string;
    footerRight?: string;
    fontSize?: number;
    marginPt?: number;
    colorHex?: string;
    skipFirstPage?: boolean;
  }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const total = doc.getPageCount();
  const size = options.fontSize ?? 10;
  const margin = options.marginPt ?? 24;
  const c = hexToRgb(options.colorHex || "#334155");
  const color = rgb(c.r, c.g, c.b);

  const resolveTokens = (txt: string | undefined, pageNum: number) =>
    (txt || "")
      .replace(/\{page\}/g, String(pageNum))
      .replace(/\{total\}/g, String(total))
      .trim();

  for (let i = 0; i < total; i++) {
    if (options.skipFirstPage && i === 0) continue;
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const pageNum = i + 1;

    const slots: Array<{ text: string; xAlign: "left" | "center" | "right"; y: number }> = [
      { text: resolveTokens(options.headerLeft, pageNum), xAlign: "left", y: height - margin },
      { text: resolveTokens(options.headerCenter, pageNum), xAlign: "center", y: height - margin },
      { text: resolveTokens(options.headerRight, pageNum), xAlign: "right", y: height - margin },
      { text: resolveTokens(options.footerLeft, pageNum), xAlign: "left", y: margin },
      { text: resolveTokens(options.footerCenter, pageNum), xAlign: "center", y: margin },
      { text: resolveTokens(options.footerRight, pageNum), xAlign: "right", y: margin },
    ];

    for (const slot of slots) {
      if (!slot.text) continue;
      const w = font.widthOfTextAtSize(slot.text, size);
      let x = margin;
      if (slot.xAlign === "center") x = (width - w) / 2;
      else if (slot.xAlign === "right") x = width - w - margin;
      page.drawText(slot.text, { x, y: slot.y, size, font, color });
    }
  }

  return { bytes: new Uint8Array(await doc.save()), pageCount: total };
}

export async function addDateToPdf(
  bytes: Uint8Array,
  options: {
    dateText: string;
    fontSize?: number;
    colorHex?: string;
    placementMode: "preset" | "coordinates";
    preset?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
    targetPagesOneBased?: number[];
    pageIndex?: number;
    xPt?: number;
    yPtFromBottom?: number;
  }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const count = doc.getPageCount();
  const size = options.fontSize ?? 12;
  const c = hexToRgb(options.colorHex || "#0f172a");
  const color = rgb(c.r, c.g, c.b);
  const textW = font.widthOfTextAtSize(options.dateText, size);

  if (options.placementMode === "coordinates") {
    const idx = Math.min(Math.max(options.pageIndex ?? 0, 0), count - 1);
    const page = doc.getPage(idx);
    page.drawText(options.dateText, {
      x: options.xPt ?? 36,
      y: options.yPtFromBottom ?? 36,
      size,
      font,
      color,
    });
  } else {
    const targetSet = options.targetPagesOneBased ? new Set(options.targetPagesOneBased) : null;
    const pad = 28;
    for (let i = 0; i < count; i++) {
      if (targetSet && !targetSet.has(i + 1)) continue;
      const page = doc.getPage(i);
      const { width, height } = page.getSize();
      let x = pad;
      let y = pad;
      if (options.preset === "top-left") {
        x = pad;
        y = height - pad - size;
      } else if (options.preset === "top-right") {
        x = width - textW - pad;
        y = height - pad - size;
      } else if (options.preset === "bottom-right") {
        x = width - textW - pad;
        y = pad;
      }
      page.drawText(options.dateText, { x, y, size, font, color });
    }
  }

  return { bytes: new Uint8Array(await doc.save()), pageCount: count };
}

export async function addBatesNumberingToPdf(
  bytes: Uint8Array,
  options: {
    prefix?: string;
    suffix?: string;
    startNumber: number;
    digits: number;
    position: "bottom-right" | "bottom-left" | "bottom-center" | "top-right" | "top-left";
    fontSize?: number;
    colorHex?: string;
  }
): Promise<{ bytes: Uint8Array; pageCount: number; lastBates: string }> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.CourierBold);
  const count = doc.getPageCount();
  const size = options.fontSize ?? 11;
  const c = hexToRgb(options.colorHex || "#0f172a");
  const color = rgb(c.r, c.g, c.b);
  const margin = 24;
  let lastBates = "";

  for (let i = 0; i < count; i++) {
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const numStr = String(options.startNumber + i).padStart(Math.max(1, options.digits), "0");
    const label = `${options.prefix || ""}${numStr}${options.suffix || ""}`;
    lastBates = label;

    const textW = font.widthOfTextAtSize(label, size);
    const y = options.position.startsWith("top") ? height - margin : margin;
    let x = width - textW - margin;
    if (options.position.endsWith("left")) x = margin;
    else if (options.position.endsWith("center")) x = (width - textW) / 2;

    page.drawText(label, { x, y, size, font, color });
  }

  return { bytes: new Uint8Array(await doc.save()), pageCount: count, lastBates };
}

export async function flattenPdfForm(
  bytes: Uint8Array
): Promise<{ bytes: Uint8Array; pageCount: number; flattenedFieldCount: number }> {
  const doc = await PDFDocument.load(bytes);
  const form = doc.getForm();
  const fields = form.getFields();
  const fieldCount = fields.length;
  if (fieldCount > 0) {
    form.flatten();
  }
  return {
    bytes: new Uint8Array(await doc.save()),
    pageCount: doc.getPageCount(),
    flattenedFieldCount: fieldCount,
  };
}

export interface PdfPermissionsInput {
  printing?: boolean | "lowResolution" | "highResolution";
  modifying?: boolean;
  copying?: boolean;
  annotating?: boolean;
  fillingForms?: boolean;
  contentAccessibility?: boolean;
  documentAssembly?: boolean;
}

export async function protectPdfWithPassword(
  bytes: Uint8Array,
  options: {
    userPassword: string;
    ownerPassword?: string;
    permissions?: PdfPermissionsInput;
  }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (!options.userPassword) {
    throw new Error("Please enter a password to protect this PDF.");
  }
  const doc = await PDFDocument.load(bytes);
  doc.encrypt({
    userPassword: options.userPassword,
    ownerPassword: options.ownerPassword || options.userPassword,
    algorithm: "AES-256",
    permissions: options.permissions ?? {
      printing: "highResolution",
      modifying: false,
      copying: false,
      annotating: false,
      fillingForms: false,
      contentAccessibility: true,
      documentAssembly: false,
    },
  });
  return {
    bytes: new Uint8Array(await doc.save()),
    pageCount: doc.getPageCount(),
  };
}

export async function unlockPdfWithPassword(
  bytes: Uint8Array,
  password: string
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (!password) {
    throw new Error("Please enter the authorized password to unlock this PDF.");
  }
  const src = await PDFDocument.load(bytes, { password });
  const clean = await PDFDocument.create();
  const copied = await clean.copyPages(src, src.getPageIndices());
  for (const page of copied) {
    clean.addPage(page);
  }
  return {
    bytes: new Uint8Array(await clean.save()),
    pageCount: clean.getPageCount(),
  };
}

export async function changePdfPassword(
  bytes: Uint8Array,
  currentPassword: string,
  newUserPassword: string,
  newOwnerPassword?: string
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (!currentPassword) {
    throw new Error("Please enter the current password to authorize this change.");
  }
  if (!newUserPassword) {
    throw new Error("Please enter the new password.");
  }
  const src = await PDFDocument.load(bytes, { password: currentPassword });
  const clean = await PDFDocument.create();
  const copied = await clean.copyPages(src, src.getPageIndices());
  for (const page of copied) {
    clean.addPage(page);
  }
  clean.encrypt({
    userPassword: newUserPassword,
    ownerPassword: newOwnerPassword || newUserPassword,
    algorithm: "AES-256",
  });
  return {
    bytes: new Uint8Array(await clean.save()),
    pageCount: clean.getPageCount(),
  };
}

export async function restrictPdfPermissions(
  bytes: Uint8Array,
  options: {
    ownerPassword: string;
    userPassword?: string;
    permissions: PdfPermissionsInput;
  }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (!options.ownerPassword) {
    throw new Error("An owner password is required to enforce permission restrictions.");
  }
  const doc = await PDFDocument.load(bytes);
  doc.encrypt({
    ownerPassword: options.ownerPassword,
    userPassword: options.userPassword || undefined,
    algorithm: "AES-256",
    permissions: options.permissions,
  });
  return {
    bytes: new Uint8Array(await doc.save()),
    pageCount: doc.getPageCount(),
  };
}

export async function removePdfMetadata(
  bytes: Uint8Array
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  doc.setTitle("");
  doc.setAuthor("");
  doc.setSubject("");
  doc.setKeywords([]);
  doc.setCreator("");
  doc.setProducer("");

  // Remove XMP metadata stream from catalog
  doc.catalog.delete(PDFName.of("Metadata"));
  // Remove /Info reference from trailer so no residual info dictionary remains
  delete doc.context.trailerInfo.Info;

  return {
    bytes: new Uint8Array(await doc.save()),
    pageCount: doc.getPageCount(),
  };
}

function matchPaperName(widthPt: number, heightPt: number): string {
  const minDim = Math.min(widthPt, heightPt);
  const maxDim = Math.max(widthPt, heightPt);
  for (const [name, [pw, ph]] of Object.entries(PAPER_SIZES)) {
    const pMin = Math.min(pw, ph);
    const pMax = Math.max(pw, ph);
    if (Math.abs(minDim - pMin) <= 3 && Math.abs(maxDim - pMax) <= 3) {
      return name;
    }
  }
  return "Custom";
}

export interface PdfInspectionReport {
  fileSizeBytes: number;
  pageCount: number;
  headerVersion: string | null;
  catalogVersion: string | null;
  isEncrypted: boolean;
  hasXmpMetadata: boolean;
  hasAcroForm: boolean;
  formFieldCount: number;
  hasOutlines: boolean;
  embeddedFileCount: number;
  pdfaHint: string | null;
  metadata: {
    title: string;
    author: string;
    subject: string;
    keywords: string;
    creator: string;
    producer: string;
    creationDate: string;
    modificationDate: string;
  };
  pages: Array<{
    pageNumber: number;
    widthPt: number;
    heightPt: number;
    widthMm: number;
    heightMm: number;
    widthIn: number;
    heightIn: number;
    rotation: number;
    orientation: "Portrait" | "Landscape" | "Square";
    paperMatch: string;
    annotationCount: number;
  }>;
  structure: {
    totalIndirectObjects: number;
    streamCount: number;
    dictCount: number;
    fontObjectCount: number;
    imageObjectCount: number;
    totalAnnotations: number;
  };
  sizeBreakdown: {
    imagesBytes: number;
    fontsBytes: number;
    contentStreamsBytes: number;
    metadataBytes: number;
    otherStreamsBytes: number;
    overheadBytes: number;
  };
  fonts: Array<{
    name: string;
    subtype: string;
    embedded: boolean;
    subset: boolean;
  }>;
  colorSpaces: Array<{
    name: string;
    source: string;
  }>;
}

export async function inspectPdfComplete(bytes: Uint8Array): Promise<PdfInspectionReport> {
  const headerVersion = extractPdfHeaderVersion(bytes);
  const doc = await PDFDocument.load(bytes);
  const pageCount = doc.getPageCount();

  const catalogVersionObj = doc.catalog.lookup(PDFName.of("Version"));
  const catalogVersion = catalogVersionObj ? catalogVersionObj.toString().replace(/^\//, "") : null;

  const xmpObj = doc.catalog.lookup(PDFName.of("Metadata"));
  let hasXmpMetadata = false;
  let pdfaHint: string | null = null;
  let metadataStreamBytes = 0;

  if (xmpObj instanceof PDFRawStream) {
    hasXmpMetadata = true;
    metadataStreamBytes = xmpObj.contents.byteLength;
    const xmpText = new TextDecoder("utf-8", { fatal: false }).decode(xmpObj.contents.subarray(0, 8192));
    const partMatch = xmpText.match(/pdfaid:part[^>]*>(\d+)</i);
    const confMatch = xmpText.match(/pdfaid:conformance[^>]*>([A-Z]+)</i);
    if (partMatch) {
      pdfaHint = `PDF/A-${partMatch[1]}${confMatch ? confMatch[1].toLowerCase() : ""}`;
    }
  } else if (xmpObj instanceof PDFStream) {
    hasXmpMetadata = true;
  }

  let formFieldCount = 0;
  let hasAcroForm = false;
  try {
    const acroObj = doc.catalog.lookup(PDFName.of("AcroForm"));
    if (acroObj) {
      hasAcroForm = true;
      formFieldCount = doc.getForm().getFields().length;
    }
  } catch {
    // Ignore malformed AcroForm counts
  }

  const hasOutlines = Boolean(doc.catalog.lookup(PDFName.of("Outlines")));

  let embeddedFileCount = 0;
  const namesObj = doc.catalog.lookupMaybe(PDFName.of("Names"), PDFDict);
  if (namesObj) {
    const efTree = namesObj.lookupMaybe(PDFName.of("EmbeddedFiles"), PDFDict);
    if (efTree) {
      const namesArr = efTree.lookupMaybe(PDFName.of("Names"), PDFArray);
      if (namesArr) embeddedFileCount = Math.floor(namesArr.size() / 2);
    }
  }

  const pages: PdfInspectionReport["pages"] = [];
  let totalAnnotations = 0;

  for (let i = 0; i < pageCount; i++) {
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const rot = page.getRotation().angle;
    const annots = page.node.lookupMaybe(PDFName.of("Annots"), PDFArray);
    const annotationCount = annots ? annots.size() : 0;
    totalAnnotations += annotationCount;

    const orientation: "Portrait" | "Landscape" | "Square" =
      Math.abs(width - height) < 1 ? "Square" : width > height ? "Landscape" : "Portrait";

    pages.push({
      pageNumber: i + 1,
      widthPt: Math.round(width * 100) / 100,
      heightPt: Math.round(height * 100) / 100,
      widthMm: Math.round((width * 25.4) / 72 * 10) / 10,
      heightMm: Math.round((height * 25.4) / 72 * 10) / 10,
      widthIn: Math.round((width / 72) * 100) / 100,
      heightIn: Math.round((height / 72) * 100) / 100,
      rotation: rot,
      orientation,
      paperMatch: matchPaperName(width, height),
      annotationCount,
    });
  }

  // Enumerate indirect objects for size breakdown, fonts, and color spaces
  const indirectObjects = doc.context.enumerateIndirectObjects();
  let streamCount = 0;
  let dictCount = 0;
  let fontObjectCount = 0;
  let imageObjectCount = 0;
  let imagesBytes = 0;
  let fontsBytes = 0;
  let contentStreamsBytes = 0;
  let otherStreamsBytes = 0;

  const fontMap = new Map<string, { name: string; subtype: string; embedded: boolean; subset: boolean }>();
  const colorSpaceMap = new Map<string, string>();

  // Track content stream refs from pages
  const contentRefs = new Set<string>();
  for (let i = 0; i < pageCount; i++) {
    const contents = doc.getPage(i).node.get(PDFName.of("Contents"));
    if (contents instanceof PDFRef) contentRefs.add(contents.toString());
    else if (contents instanceof PDFArray) {
      for (let k = 0; k < contents.size(); k++) {
        const item = contents.get(k);
        if (item instanceof PDFRef) contentRefs.add(item.toString());
      }
    }
  }

  for (const [ref, obj] of indirectObjects) {
    if (obj instanceof PDFRawStream || obj instanceof PDFStream) {
      streamCount++;
      const streamLen = obj instanceof PDFRawStream ? obj.contents.byteLength : 0;
      const dict = obj.dict;
      const subtype = dict.get(PDFName.of("Subtype"))?.toString();
      const type = dict.get(PDFName.of("Type"))?.toString();

      if (subtype === "/Image") {
        imageObjectCount++;
        imagesBytes += streamLen;
        const cs = dict.get(PDFName.of("ColorSpace"));
        if (cs) {
          const csName = cs instanceof PDFArray ? cs.get(0)?.toString() || "Array" : cs.toString();
          colorSpaceMap.set(csName.replace(/^\//, ""), "Image XObject");
        }
      } else if (type === "/FontFile" || subtype === "/Type1C" || subtype === "/CIDFontType0C" || dict.has(PDFName.of("Length1"))) {
        fontsBytes += streamLen;
      } else if (type === "/Metadata" || subtype === "/XML") {
        // Already tracked
      } else if (contentRefs.has(ref.toString())) {
        contentStreamsBytes += streamLen;
      } else {
        otherStreamsBytes += streamLen;
      }
    } else if (obj instanceof PDFDict) {
      dictCount++;
      const type = obj.get(PDFName.of("Type"))?.toString();
      if (type === "/Font") {
        fontObjectCount++;
        const baseFont = obj.get(PDFName.of("BaseFont"))?.toString().replace(/^\//, "") || "Unnamed";
        const subtype = obj.get(PDFName.of("Subtype"))?.toString().replace(/^\//, "") || "Unknown";
        const subset = /^[A-Z]{6}\+/.test(baseFont);

        const desc = obj.lookupMaybe(PDFName.of("FontDescriptor"), PDFDict);
        const embedded = Boolean(
          desc &&
            (desc.has(PDFName.of("FontFile")) ||
              desc.has(PDFName.of("FontFile2")) ||
              desc.has(PDFName.of("FontFile3")))
        );

        const key = `${baseFont}:${subtype}`;
        if (!fontMap.has(key)) {
          fontMap.set(key, { name: baseFont, subtype, embedded, subset });
        }
      }

      const csDict = obj.lookupMaybe(PDFName.of("ColorSpace"), PDFDict);
      if (csDict) {
        for (const [, val] of csDict.entries()) {
          const csName = val instanceof PDFArray ? val.get(0)?.toString() : val?.toString();
          if (csName) colorSpaceMap.set(csName.replace(/^\//, ""), "Page/Resource ColorSpace");
        }
      }
    }
  }

  // OutputIntents check for ICC/CMYK print PDFs
  const outputIntents = doc.catalog.lookupMaybe(PDFName.of("OutputIntents"), PDFArray);
  if (outputIntents && outputIntents.size() > 0) {
    colorSpaceMap.set("OutputIntent (Print Profile)", "Catalog OutputIntents");
  }
  if (colorSpaceMap.size === 0 && pageCount > 0) {
    colorSpaceMap.set("DeviceRGB / Standard", "Implicit default");
  }

  const accountedStreams = imagesBytes + fontsBytes + contentStreamsBytes + metadataStreamBytes + otherStreamsBytes;
  const overheadBytes = Math.max(0, bytes.byteLength - accountedStreams);

  return {
    fileSizeBytes: bytes.byteLength,
    pageCount,
    headerVersion,
    catalogVersion,
    isEncrypted: doc.isEncrypted,
    hasXmpMetadata,
    hasAcroForm,
    formFieldCount,
    hasOutlines,
    embeddedFileCount,
    pdfaHint,
    metadata: {
      title: doc.getTitle() || "",
      author: doc.getAuthor() || "",
      subject: doc.getSubject() || "",
      keywords: doc.getKeywords() || "",
      creator: doc.getCreator() || "",
      producer: doc.getProducer() || "",
      creationDate: doc.getCreationDate()?.toISOString() || "",
      modificationDate: doc.getModificationDate()?.toISOString() || "",
    },
    pages,
    structure: {
      totalIndirectObjects: indirectObjects.length,
      streamCount,
      dictCount,
      fontObjectCount,
      imageObjectCount,
      totalAnnotations,
    },
    sizeBreakdown: {
      imagesBytes,
      fontsBytes,
      contentStreamsBytes,
      metadataBytes: metadataStreamBytes,
      otherStreamsBytes,
      overheadBytes,
    },
    fonts: Array.from(fontMap.values()),
    colorSpaces: Array.from(colorSpaceMap.entries()).map(([name, source]) => ({ name, source })),
  };
}

export interface EditorOverlayItem {
  id: string;
  pageIndex: number;
  kind: "text" | "image" | "highlight" | "rect" | "ink";
  // Coordinates normalized (0..1) relative to page display width/height (top-left origin)
  xRatio: number;
  yRatio: number;
  widthRatio?: number;
  heightRatio?: number;
  text?: string;
  fontSize?: number;
  colorHex?: string;
  opacity?: number;
  imageBytes?: Uint8Array;
  imageType?: "png" | "jpg";
  inkPoints?: Array<{ xRatio: number; yRatio: number }>;
  strokeWidth?: number;
}

export interface FormFieldSnapshot {
  name: string;
  type: "text" | "checkbox" | "dropdown" | "radio" | "optionlist" | "other";
  value: string | boolean;
  options?: string[];
}

export async function readAcroFormFields(bytes: Uint8Array): Promise<FormFieldSnapshot[]> {
  const doc = await PDFDocument.load(bytes);
  const form = doc.getForm();
  const fields = form.getFields();
  return fields.map((field) => {
    const name = field.getName();
    if (field instanceof PDFTextField) {
      return { name, type: "text", value: field.getText() || "" };
    }
    if (field instanceof PDFCheckBox) {
      return { name, type: "checkbox", value: field.isChecked() };
    }
    if (field instanceof PDFDropdown) {
      return {
        name,
        type: "dropdown",
        value: field.getSelected()[0] || "",
        options: field.getOptions(),
      };
    }
    if (field instanceof PDFRadioGroup) {
      return {
        name,
        type: "radio",
        value: field.getSelected() || "",
        options: field.getOptions(),
      };
    }
    if (field instanceof PDFOptionList) {
      return {
        name,
        type: "optionlist",
        value: field.getSelected()[0] || "",
        options: field.getOptions(),
      };
    }
    return { name, type: "other", value: "" };
  });
}

export async function applyEditorChangesToPdf(
  bytes: Uint8Array,
  options: {
    overlays: EditorOverlayItem[];
    pageOrderZeroBased?: number[];
    rotationsByZeroIndex?: Record<number, number>;
    formValues?: Record<string, string | boolean>;
    flattenForms?: boolean;
  }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);

  // 1. Apply form field values if provided
  if (options.formValues && Object.keys(options.formValues).length > 0) {
    const form = doc.getForm();
    for (const [name, val] of Object.entries(options.formValues)) {
      try {
        const field = form.getField(name);
        if (field instanceof PDFTextField && typeof val === "string") {
          field.setText(val);
        } else if (field instanceof PDFCheckBox && typeof val === "boolean") {
          if (val) field.check();
          else field.uncheck();
        } else if (field instanceof PDFDropdown && typeof val === "string" && val) {
          field.select(val);
        } else if (field instanceof PDFRadioGroup && typeof val === "string" && val) {
          field.select(val);
        }
      } catch {
        // Ignore mismatched field safely
      }
    }
    if (options.flattenForms) {
      form.flatten();
    }
  }

  // 2. Draw overlays onto original pages before reordering/deleting
  for (const item of options.overlays) {
    if (item.pageIndex < 0 || item.pageIndex >= doc.getPageCount()) continue;
    const page = doc.getPage(item.pageIndex);
    const { width, height } = page.getSize();
    const c = hexToRgb(item.colorHex || "#0f172a");
    const color = rgb(c.r, c.g, c.b);

    if (item.kind === "text" && item.text) {
      const fontSize = item.fontSize ?? 14;
      const x = item.xRatio * width;
      const y = height - item.yRatio * height - fontSize;
      const lines = item.text.split("\n");
      lines.forEach((line, idx) => {
        page.drawText(line, {
          x,
          y: y - idx * (fontSize * 1.25),
          size: fontSize,
          font,
          color,
          opacity: item.opacity ?? 1,
        });
      });
    } else if (item.kind === "image" && item.imageBytes) {
      const img =
        item.imageType === "jpg"
          ? await doc.embedJpg(item.imageBytes)
          : await doc.embedPng(item.imageBytes);
      const drawW = (item.widthRatio ?? 0.25) * width;
      const drawH = item.heightRatio
        ? item.heightRatio * height
        : (drawW / img.width) * img.height;
      const x = item.xRatio * width;
      const y = height - item.yRatio * height - drawH;
      page.drawImage(img, {
        x,
        y,
        width: drawW,
        height: drawH,
        opacity: item.opacity ?? 1,
      });
    } else if (item.kind === "highlight" || item.kind === "rect") {
      const w = (item.widthRatio ?? 0.2) * width;
      const h = (item.heightRatio ?? 0.05) * height;
      const x = item.xRatio * width;
      const y = height - item.yRatio * height - h;
      page.drawRectangle({
        x,
        y,
        width: w,
        height: h,
        color: item.kind === "highlight" ? color : undefined,
        borderColor: item.kind === "rect" ? color : undefined,
        borderWidth: item.kind === "rect" ? item.strokeWidth ?? 2 : 0,
        opacity: item.kind === "highlight" ? item.opacity ?? 0.35 : 0,
        borderOpacity: item.kind === "rect" ? item.opacity ?? 1 : 0,
      });
    } else if (item.kind === "ink" && item.inkPoints && item.inkPoints.length > 1) {
      for (let k = 1; k < item.inkPoints.length; k++) {
        const p1 = item.inkPoints[k - 1];
        const p2 = item.inkPoints[k];
        page.drawLine({
          start: { x: p1.xRatio * width, y: height - p1.yRatio * height },
          end: { x: p2.xRatio * width, y: height - p2.yRatio * height },
          thickness: item.strokeWidth ?? 2.2,
          color,
          opacity: item.opacity ?? 1,
        });
      }
    }
  }

  // 3. Apply rotations
  if (options.rotationsByZeroIndex) {
    for (const [idxStr, delta] of Object.entries(options.rotationsByZeroIndex)) {
      const idx = Number(idxStr);
      if (delta && idx >= 0 && idx < doc.getPageCount()) {
        const page = doc.getPage(idx);
        const curr = page.getRotation().angle;
        page.setRotation(degrees((curr + delta) % 360));
      }
    }
  }

  // 4. Reorder / delete pages if specified
  if (options.pageOrderZeroBased && options.pageOrderZeroBased.length > 0) {
    const out = await PDFDocument.create();
    const copied = await out.copyPages(doc, options.pageOrderZeroBased);
    for (const p of copied) out.addPage(p);
    return { bytes: new Uint8Array(await out.save()), pageCount: out.getPageCount() };
  }

  return { bytes: new Uint8Array(await doc.save()), pageCount: doc.getPageCount() };
}

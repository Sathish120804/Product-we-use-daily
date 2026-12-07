export type RasterImageFormat = "image/png" | "image/jpeg" | "image/webp";

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

export async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((mod) => {
      if (typeof window !== "undefined" && mod.GlobalWorkerOptions) {
        mod.GlobalWorkerOptions.workerSrc = "/workers/pdf.worker.min.mjs";
      }
      return mod;
    });
  }
  return pdfjsPromise;
}

export async function openPdfJsDocument(bytes: Uint8Array, password?: string) {
  const pdfjs = await getPdfJs();
  // Clone bytes because PDF.js transfers the ArrayBuffer to its worker
  const copy = new Uint8Array(bytes);
  const loadingTask = pdfjs.getDocument({
    data: copy,
    password,
    useSystemFonts: true,
  });
  return loadingTask.promise;
}

export async function renderPageToCanvas(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pdfDoc: any,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale = 1.5,
  extraRotation = 0
): Promise<{ width: number; height: number }> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale, rotation: (page.rotate + extraRotation) % 360 });
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    throw new Error("Unable to initialize 2D canvas context.");
  }

  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: context,
    viewport,
    canvas,
  }).promise;

  page.cleanup();
  return { width: canvas.width, height: canvas.height };
}

export async function renderPageToImageBlob(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pdfDoc: any,
  pageNumber: number,
  options: {
    format: RasterImageFormat;
    quality?: number;
    scale?: number;
  }
): Promise<{ blob: Blob; width: number; height: number; previewUrl: string }> {
  const canvas = document.createElement("canvas");
  const { width, height } = await renderPageToCanvas(
    pdfDoc,
    pageNumber,
    canvas,
    options.scale ?? 2
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error(`Failed to encode page ${pageNumber} as ${options.format}.`));
      },
      options.format,
      options.quality ?? 0.92
    );
  });

  // Free canvas memory immediately
  canvas.width = 0;
  canvas.height = 0;

  return {
    blob,
    width,
    height,
    previewUrl: URL.createObjectURL(blob),
  };
}

export async function renderPdfThumbnails(
  bytes: Uint8Array,
  options?: { scale?: number; onProgress?: (pct: number) => void }
): Promise<Array<{ pageNumber: number; dataUrl: string; width: number; height: number }>> {
  const pdfDoc = await openPdfJsDocument(bytes);
  const scale = options?.scale ?? 0.35;
  const thumbnails: Array<{ pageNumber: number; dataUrl: string; width: number; height: number }> = [];

  try {
    const numPages = pdfDoc.numPages;
    for (let i = 1; i <= numPages; i++) {
      const canvas = document.createElement("canvas");
      const { width, height } = await renderPageToCanvas(pdfDoc, i, canvas, scale);
      thumbnails.push({
        pageNumber: i,
        dataUrl: canvas.toDataURL("image/jpeg", 0.8),
        width,
        height,
      });
      canvas.width = 0;
      canvas.height = 0;
      options?.onProgress?.(Math.round((i / numPages) * 100));
    }
    return thumbnails;
  } finally {
    await pdfDoc.destroy();
  }
}

export interface PageTextExtraction {
  pageNumber: number;
  text: string;
  wordCount: number;
  charCount: number;
  charCountNoSpaces: number;
  lineCount: number;
}

export async function extractTextByPage(
  bytes: Uint8Array,
  onProgress?: (pct: number) => void
): Promise<PageTextExtraction[]> {
  const pdfDoc = await openPdfJsDocument(bytes);
  const pages: PageTextExtraction[] = [];

  try {
    const numPages = pdfDoc.numPages;
    for (let i = 1; i <= numPages; i++) {
      const page = await pdfDoc.getPage(i);
      const content = await page.getTextContent();

      let lastY: number | null = null;
      const lines: string[] = [];
      let currentLine = "";

      for (const rawItem of content.items) {
        if (!rawItem || typeof rawItem !== "object" || !("str" in rawItem)) continue;
        const item = rawItem as { str: string; transform?: number[] };
        const y = Array.isArray(item.transform) ? item.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          if (currentLine.trim()) lines.push(currentLine.trimEnd());
          currentLine = item.str;
        } else {
          if (currentLine && item.str && !currentLine.endsWith(" ") && !item.str.startsWith(" ")) {
            currentLine += " ";
          }
          currentLine += item.str;
        }
        if (y !== null) lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trimEnd());

      const text = lines.join("\n").trim();
      const words = text ? text.split(/\s+/).filter(Boolean) : [];
      pages.push({
        pageNumber: i,
        text,
        wordCount: words.length,
        charCount: text.length,
        charCountNoSpaces: text.replace(/\s+/g, "").length,
        lineCount: text ? lines.length : 0,
      });
      page.cleanup();
      onProgress?.(Math.round((i / numPages) * 100));
    }
    return pages;
  } finally {
    await pdfDoc.destroy();
  }
}

export async function extractPdfAttachmentsClient(bytes: Uint8Array): Promise<
  Array<{
    filename: string;
    description: string;
    sizeBytes: number;
    blob: Blob;
  }>
> {
  const pdfDoc = await openPdfJsDocument(bytes);
  try {
    const attachments = await pdfDoc.getAttachments();
    if (!attachments) return [];
    return Object.entries(attachments).map(([key, rawItem]) => {
      const item = rawItem as {
        content: Uint8Array | ArrayBuffer;
        filename?: string;
        description?: string;
      };
      const content = item.content instanceof Uint8Array ? item.content : new Uint8Array(item.content);
      const copy = new Uint8Array(content);
      const blob = new Blob([copy], { type: "application/octet-stream" });
      return {
        filename: item.filename || key,
        description: item.description || "",
        sizeBytes: copy.byteLength,
        blob,
      };
    });
  } finally {
    await pdfDoc.destroy();
  }
}

export async function extractEmbeddedImagesFromPdf(
  bytes: Uint8Array,
  onProgress?: (pct: number) => void
): Promise<
  Array<{
    pageNumber: number;
    name: string;
    width: number;
    height: number;
    blob: Blob;
    previewUrl: string;
    filename: string;
  }>
> {
  const pdfjs = await getPdfJs();
  const pdfDoc = await openPdfJsDocument(bytes);
  const extracted: Array<{
    pageNumber: number;
    name: string;
    width: number;
    height: number;
    blob: Blob;
    previewUrl: string;
    filename: string;
  }> = [];

  try {
    const numPages = pdfDoc.numPages;
    const seenKeys = new Set<string>();
    const OPS = pdfjs.OPS;

    for (let p = 1; p <= numPages; p++) {
      const page = await pdfDoc.getPage(p);
      const opList = await page.getOperatorList();

      for (let idx = 0; idx < opList.fnArray.length; idx++) {
        const fn = opList.fnArray[idx];
        if (fn === OPS.paintImageXObject || fn === OPS.paintImageXObjectRepeat) {
          const objName = opList.argsArray[idx]?.[0];
          if (typeof objName !== "string") continue;
          const uniqueKey = `${p}:${objName}`;
          if (seenKeys.has(uniqueKey)) continue;
          seenKeys.add(uniqueKey);

          try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const imgData: any = await new Promise((resolve, reject) => {
              const timeout = setTimeout(() => reject(new Error("Timed out loading image object")), 3000);
              page.objs.get(objName, (data: unknown) => {
                clearTimeout(timeout);
                resolve(data);
              });
            });

            if (!imgData || !imgData.width || !imgData.height) continue;

            const canvas = document.createElement("canvas");
            canvas.width = imgData.width;
            canvas.height = imgData.height;
            const ctx = canvas.getContext("2d");
            if (!ctx) continue;

            if (imgData.bitmap) {
              ctx.drawImage(imgData.bitmap, 0, 0);
            } else if (imgData.data) {
              const rgba = new Uint8ClampedArray(imgData.width * imgData.height * 4);
              const src = imgData.data as Uint8ClampedArray | Uint8Array;
              const pixelCount = imgData.width * imgData.height;
              if (src.length === pixelCount * 4) {
                rgba.set(src);
              } else if (src.length === pixelCount * 3) {
                for (let k = 0, j = 0; k < pixelCount; k++, j += 3) {
                  rgba[k * 4] = src[j];
                  rgba[k * 4 + 1] = src[j + 1];
                  rgba[k * 4 + 2] = src[j + 2];
                  rgba[k * 4 + 3] = 255;
                }
              } else if (src.length === pixelCount) {
                for (let k = 0; k < pixelCount; k++) {
                  const v = src[k];
                  rgba[k * 4] = v;
                  rgba[k * 4 + 1] = v;
                  rgba[k * 4 + 2] = v;
                  rgba[k * 4 + 3] = 255;
                }
              } else {
                continue;
              }
              ctx.putImageData(new ImageData(rgba, imgData.width, imgData.height), 0, 0);
            } else {
              continue;
            }

            const blob = await new Promise<Blob | null>((resolve) =>
              canvas.toBlob((b) => resolve(b), "image/png")
            );
            canvas.width = 0;
            canvas.height = 0;
            if (!blob) continue;

            const filename = `page-${p}-${objName.replace(/[^a-zA-Z0-9_-]/g, "_")}.png`;
            extracted.push({
              pageNumber: p,
              name: objName,
              width: imgData.width,
              height: imgData.height,
              blob,
              previewUrl: URL.createObjectURL(blob),
              filename,
            });
          } catch {
            // Skip unreadable image resource cleanly
          }
        }
      }

      page.cleanup();
      onProgress?.(Math.round((p / numPages) * 100));
    }
    return extracted;
  } finally {
    await pdfDoc.destroy();
  }
}

export async function detectBlankPagesClient(
  bytes: Uint8Array,
  thresholdRatio = 0.004, // <0.4% non-white pixels => blank
  onProgress?: (pct: number) => void
): Promise<Array<{ pageNumber: number; nonWhiteRatio: number; isLikelyBlank: boolean }>> {
  const pdfDoc = await openPdfJsDocument(bytes);
  const results: Array<{ pageNumber: number; nonWhiteRatio: number; isLikelyBlank: boolean }> = [];

  try {
    const numPages = pdfDoc.numPages;
    for (let p = 1; p <= numPages; p++) {
      const canvas = document.createElement("canvas");
      const { width, height } = await renderPageToCanvas(pdfDoc, p, canvas, 0.3);
      const ctx = canvas.getContext("2d");
      let nonWhite = 0;
      const total = width * height;
      if (ctx && total > 0) {
        const data = ctx.getImageData(0, 0, width, height).data;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245) {
            nonWhite++;
          }
        }
      }
      canvas.width = 0;
      canvas.height = 0;

      const ratio = total > 0 ? nonWhite / total : 0;
      results.push({
        pageNumber: p,
        nonWhiteRatio: ratio,
        isLikelyBlank: ratio <= thresholdRatio,
      });
      onProgress?.(Math.round((p / numPages) * 100));
    }
    return results;
  } finally {
    await pdfDoc.destroy();
  }
}

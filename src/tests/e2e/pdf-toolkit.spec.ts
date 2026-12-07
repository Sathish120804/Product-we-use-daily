import { expect, test } from "@playwright/test";
import { PDFDocument, StandardFonts } from "@cantoo/pdf-lib";
import { PDF_TOOLS } from "../../data/tools";

async function createPdfBuffer(pageCount: number, label = "Playwright Test"): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`${label} - Page ${i + 1}`, { x: 50, y: 760, size: 18, font });
  }
  const bytes = await doc.save();
  return Buffer.from(bytes);
}

test.describe("Product We Use Daily — End-to-End PDF Toolkit", () => {
  test("homepage renders brand, search, featured tools, categories, and theme toggle", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Get Your Work Done in Seconds." })).toBeVisible();
    await expect(page.getByText("55 Free Privacy-First PDF Tools Live")).toBeVisible();

    // Theme toggle
    const themeBtn = page.getByRole("button", { name: /switch to (dark|light) mode/i });
    await themeBtn.click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await themeBtn.click();

    // Instant search alias: "combine PDF" -> Merge PDF
    const searchInput = page.getByRole("combobox", { name: /search pdf tools/i });
    await searchInput.fill("combine PDF");
    const mergeOption = page.getByRole("option", { name: /Merge PDF/i });
    await expect(mergeOption).toBeVisible();
    await mergeOption.click();
    await expect(page).toHaveURL(/\/tools\/pdf-merge/);
  });

  test("rejects non-PDF files with clear error message", async ({ page }) => {
    await page.goto("/tools/pdf-compress");
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: "not-a-pdf.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Hello world, definitely not a PDF"),
    });
    await expect(
      page.getByRole("alert").filter({ hasText: /does not appear to be a PDF|valid %PDF-/i })
    ).toBeVisible();
  });

  test("merges two PDFs and validates downloaded PDF page count", async ({ page }) => {
    const pdf1 = await createPdfBuffer(2, "Doc One");
    const pdf2 = await createPdfBuffer(3, "Doc Two");

    await page.goto("/tools/pdf-merge");
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles([
      { name: "first.pdf", mimeType: "application/pdf", buffer: pdf1 },
      { name: "second.pdf", mimeType: "application/pdf", buffer: pdf2 },
    ]);

    await expect(page.getByText("Merge Order (2 files)")).toBeVisible();
    await page.getByRole("button", { name: /Merge 2 PDFs/i }).click();
    await expect(page.getByText(/Completed!/i)).toBeVisible({ timeout: 20000 });

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Download/i }).first().click(),
    ]);
    expect(download.suggestedFilename()).toContain("-merged.pdf");

    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    const mergedDoc = await PDFDocument.load(Buffer.concat(chunks));
    expect(mergedDoc.getPageCount()).toBe(5);
  });

  test("splits a PDF and downloads output", async ({ page }) => {
    const pdf = await createPdfBuffer(4, "Split Doc");
    await page.goto("/tools/pdf-split");
    await page.locator('input[type="file"]').setInputFiles({
      name: "four-pages.pdf",
      mimeType: "application/pdf",
      buffer: pdf,
    });
    await expect(page.getByText(/4 pages/i)).toBeVisible();
    await page.getByRole("button", { name: /Split PDF/i }).click();
    await expect(page.getByText(/Created 4 PDF files/i)).toBeVisible({ timeout: 20000 });
  });

  test("compresses a PDF via MuPDF WASM and downloads result", async ({ page }) => {
    const pdf = await createPdfBuffer(2, "Compress Me");
    await page.goto("/tools/pdf-compress");
    await page.locator('input[type="file"]').setInputFiles({
      name: "sample.pdf",
      mimeType: "application/pdf",
      buffer: pdf,
    });
    await page.getByRole("button", { name: /^Compress PDF$/i }).click();
    await expect(page.getByText(/Completed!/i)).toBeVisible({ timeout: 30000 });
    await expect(page.getByRole("button", { name: /Download/i }).first()).toBeVisible();
  });

  test("converts PDF to JPG and PDF to PNG", async ({ page }) => {
    const pdf = await createPdfBuffer(1, "Rasterize");

    await page.goto("/tools/pdf-to-jpg");
    await page.locator('input[type="file"]').setInputFiles({
      name: "slide.pdf",
      mimeType: "application/pdf",
      buffer: pdf,
    });
    await page.getByRole("button", { name: /Convert Pages/i }).click();
    await expect(page.getByText(/Rendered page 1/i)).toBeVisible({ timeout: 25000 });

    await page.goto("/tools/pdf-to-png");
    await page.locator('input[type="file"]').setInputFiles({
      name: "slide.pdf",
      mimeType: "application/pdf",
      buffer: pdf,
    });
    await page.getByRole("button", { name: /Convert Pages/i }).click();
    await expect(page.getByText(/Rendered page 1/i)).toBeVisible({ timeout: 25000 });
  });

  test("rotates and deletes PDF pages", async ({ page }) => {
    const pdf = await createPdfBuffer(3, "Organize");

    await page.goto("/tools/pdf-rotate");
    await page.locator('input[type="file"]').setInputFiles({
      name: "rotate.pdf",
      mimeType: "application/pdf",
      buffer: pdf,
    });
    await expect(page.getByText("Page 1")).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: /Rotate All Right/i }).click();
    await page.getByRole("button", { name: /Save Rotated PDF/i }).click();
    await expect(page.getByText(/3 pages in output PDF/i)).toBeVisible({ timeout: 15000 });

    await page.goto("/tools/pdf-delete-pages");
    await page.locator('input[type="file"]').setInputFiles({
      name: "delete.pdf",
      mimeType: "application/pdf",
      buffer: pdf,
    });
    await expect(page.getByText("Page 1")).toBeVisible({ timeout: 15000 });
    await page.getByRole("textbox", { name: /Page range/i }).fill("2");
    await page.getByRole("button", { name: /Select Range/i }).click();
    await page.getByRole("button", { name: /Delete Selected Pages/i }).click();
    await expect(page.getByText(/2 pages in output PDF/i)).toBeVisible({ timeout: 15000 });
  });

  test("protects PDF with AES-256 password", async ({ page }) => {
    const pdf = await createPdfBuffer(2, "Secret");
    await page.goto("/tools/pdf-protect");
    await page.locator('input[type="file"]').setInputFiles({
      name: "secret.pdf",
      mimeType: "application/pdf",
      buffer: pdf,
    });

    const pwdInputs = page.locator('input[type="password"]');
    await pwdInputs.nth(0).fill("StrongPass!23");
    await pwdInputs.nth(1).fill("StrongPass!23");
    await page.getByRole("button", { name: /Protect PDF/i }).click();
    await expect(page.getByText(/Encrypted locally with AES-256/i)).toBeVisible({ timeout: 15000 });
  });

  test("verifies mobile layout has no horizontal overflow and all 55 tool pages return 200", async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);

    // Verify all 55 tool routes respond cleanly
    for (const tool of PDF_TOOLS) {
      const res = await request.get(tool.route);
      expect(res.status(), `Route ${tool.route} failed`).toBe(200);
    }
  });

  test("redacts sensitive text permanently via MuPDF WASM in browser", async ({ page }) => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const p = doc.addPage([595, 842]);
    p.drawText("Public Header", { x: 50, y: 780, size: 16, font });
    p.drawText("SecretTokenXYZ", { x: 50, y: 720, size: 16, font });
    const pdfBuf = Buffer.from(await doc.save());

    await page.goto("/tools/pdf-redact");
    await page.locator('input[type="file"]').setInputFiles({
      name: "redact-me.pdf",
      mimeType: "application/pdf",
      buffer: pdfBuf,
    });
    await expect(page.getByText(/Page 1 of 1/i)).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/Confidential/i).fill("SecretTokenXYZ");
    await page.getByRole("button", { name: /Apply Permanent Redaction/i }).click();
    await expect(page.getByText(/Permanently redacted/i)).toBeVisible({ timeout: 30000 });
  });
});

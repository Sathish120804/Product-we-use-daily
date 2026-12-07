# Product We Use Daily — Production-Grade PDF Toolkit

> **"Get Your Work Done in Seconds."**
> *Simple tools. Instant results. No sign-up.*

**Product We Use Daily** is a fast, privacy-first online utility platform designed for students, working professionals, developers, creators, freelancers, and small businesses. Its flagship release includes **55 real, functional PDF tools** that execute **100% locally in the user's browser** with zero sign-up, zero forced accounts, and zero server-side file uploads.

Built independently by **Sathish A** ([sathisharunachalam1208@gmail.com](mailto:sathisharunachalam1208@gmail.com)).

---

## Key Features

- **55 Functional PDF Tools** across 6 domains:
  - **PDF Editor & Workspace (3):** PDF Editor, PDF Studio, PDF Viewer
  - **Compression & Organization (10):** Compress PDF, Merge PDF, Split PDF, Extract Pages, Delete Pages, Reorder Pages, Rotate Pages, Duplicate Pages, Reverse Pages, Page Organizer
  - **Annotation & Conversion (11):** PDF Annotator, Sign PDF (visual), PDF to Images, PDF to Text, PDF to JPG, PDF to PNG, PDF to WebP, PDF to HTML, PDF Presentation Mode, PDF Screenshot, Extract PDF Images
  - **Metadata & Analysis (11):** PDF Metadata Inspector, Remove PDF Metadata, PDF Size Analyzer, PDF Structure Inspector, PDF Page Counter, PDF Page Dimensions, PDF Version Checker, PDF Font Inspector, PDF Attachment Extractor, PDF Color Space Inspector, PDF Word Counter
  - **Editing & Security (11):** Add Watermark, Add Page Numbers, Add Header and Footer, Add Date to PDF, Bates Numbering, Flatten PDF Form, Redact PDF (true MuPDF redaction), Unlock PDF, Protect PDF (AES-256), Change PDF Password, Restrict PDF Permissions
  - **Page Layout & Printing (9):** N-up PDF, PDF Booklet Maker, Crop PDF, Resize PDF Pages, Add Margins to PDF, Merge Front and Back Scans, Extract Odd or Even Pages, Remove Pages by Range / Auto-Detect Blank Pages, PDF Compare
- **100% Client-Side Privacy Architecture:** Powered by `pdfjs-dist`, `@cantoo/pdf-lib`, `mupdf` (WebAssembly), and `jszip`. Files stay in browser memory and are validated via `%PDF-` magic-byte checks.
- **Extensible Category Architecture:** Future categories (Image, Writing, Developer, QR & Link, Calculators, Student, Career, Business, Social Media, Productivity, Editing, AI Utilities) are cleanly modeled in `src/data/categories.ts` and displayed as transparent *Coming Soon* placeholders without dead links.
- **Light & Dark Mode**, **Instant Alias Search**, **Recently Used Tools (`localStorage`)**, **SEO Sitemap/JSON-LD**, and **Strict Security Headers (CSP, `X-Frame-Options`, `X-Content-Type-Options`)**.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Tailwind CSS v4, Lucide React
- **PDF Processing & Rendering:**
  - `pdfjs-dist` (browser rendering, text extraction, attachments, embedded images, blank-page analysis)
  - `@cantoo/pdf-lib` (PDF manipulation, page imposition, AcroForm filling/flattening, metadata scrubbing, AES-256 encryption/decryption/permissions)
  - `mupdf` WASM (stream/image compression and true `applyRedactions()` content removal)
  - `jszip` (client-side ZIP packaging)
- **Testing:** Vitest (unit & integration), Playwright (end-to-end browser tests)

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy optional environment config
cp .env.example .env.local

# 3. Start development server
npm run dev
```

Open `http://localhost:3000`.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle and prerender all 64 routes |
| `npm run start` | Run production server |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint checks |
| `npm test` | Run Vitest unit & integration tests |
| `npm run test:e2e` | Run Playwright end-to-end tests |

---

## Security & Privacy Notes

- **No Server Uploads or Storage:** All 55 PDF tools operate locally in client memory.
- **No Password Logging:** Passwords entered for Protect, Unlock, Change Password, or Restrict Permissions are never logged, stored, or transmitted.
- **Honest Signature & Redaction Semantics:**
  - **Sign PDF** embeds a visual drawn/typed/uploaded signature image and explicitly clarifies it is **not** a cryptographic X.509 PKI certificate signature.
  - **Unlock PDF** strictly requires the authorized password and never attempts to crack or bypass unknown encryption.
  - **Redact PDF** uses MuPDF WebAssembly `applyRedactions()` to permanently delete underlying text, vector graphics, and image pixels inside redacted boxes.
- **Static Worker & WASM Serving:** `public/workers/pdf.worker.min.mjs` and `public/workers/mupdf-wasm.wasm` are served from `'self'` so no external CDN scripts are required under Content Security Policy.

---

## Known Limitations

- Dynamic **XFA** forms are not supported (standard AcroForms are supported).
- **PDF to Text** and **PDF Word Counter** require an embedded text layer (no client-side OCR for scanned image-only PDFs).
- Very large PDFs (100–250 MB+) are constrained by available browser tab RAM.
- Permission flags applied by **Restrict PDF Permissions** depend on compliant PDF viewer enforcement.

---

## Deployment Guide

1. Set `NEXT_PUBLIC_SITE_URL` in your hosting environment (Vercel, Cloudflare, Netlify, Node server, or Docker) so `sitemap.xml`, `robots.txt`, and canonical URLs resolve to your production domain.
2. Run `npm run build` and deploy the `.next` output with `npm run start` (or platform-native Next.js adapter).
3. Ensure HTTPS is enforced in production and keep `public/workers/pdf.worker.min.mjs` and `public/workers/mupdf-wasm.wasm` deployed with static assets.

---

## Support & Developer Links

- **Buy Me a Coffee:** [https://buymeacoffee.com/sathisharue](https://buymeacoffee.com/sathisharue)
- **Developer:** Sathish A — [sathisharunachalam1208@gmail.com](mailto:sathisharunachalam1208@gmail.com)
- **X / Twitter:** [https://x.com/Sathish06189501](https://x.com/Sathish06189501)
- **LinkedIn:** [https://www.linkedin.com/in/sathish-a-3204aa27b/](https://www.linkedin.com/in/sathish-a-3204aa27b/)

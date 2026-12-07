# Product We Use Daily — Architecture & Implementation Plan

> **"Get Your Work Done in Seconds."** — *Simple tools. Instant results. No sign-up.*

## 1. Architecture Overview

**Product We Use Daily** is a privacy-first, modular online utility platform built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**.

### Core Architectural Principles
1. **100% Client-Side Privacy-First Processing**: All 55 PDF tools execute locally inside the user's browser using WebAssembly, Web Workers, Canvas API, `pdfjs-dist`, `@cantoo/pdf-lib`, and `mupdf` (WASM) / `jszip`. Documents never leave the user's device, and there is no server upload or permanent storage.
2. **Central Tool Registry & Modular Feature Architecture**:
   - `src/data/categories.ts`: Defines active categories (`pdf`) and planned future categories (`image`, `social-media`, `writing`, `career`, `calculators`, `student`, `business`, `qr`, `productivity`, `developer`, `editing`, `ai-tools`) clearly marked as Coming Soon without dead links.
   - `src/data/tools.ts`: Central typed registry of all tools with slug, name, description, category, subcategory, keywords, aliases, icon, featured flag, status, and FAQ/SEO metadata.
   - `src/features/pdf/*`: Independent, lazy-loaded tool modules grouped by domain (`editor`, `studio`, `viewer`, `compression`, `merge`, `split`, `pages`, `conversion`, `metadata`, `security`, `annotations`, `comparison`, `printing`).
   - `src/components/tools/ToolLayout.tsx`: Reusable tool page shell handling breadcrumbs, file upload/validation, processing states (`idle`, `selected`, `validating`, `processing`, `completed`, `error`), real progress / honest indeterminate indicator, preview, download, reset, FAQs, and related tools.

## 2. Folder Structure

```text
src/
├── app/
│   ├── page.tsx                  # Homepage (Hero, Search, Featured, Categories, Recent, Support)
│   ├── layout.tsx                # Root layout, theme provider, header, footer, metadata
│   ├── globals.css               # Design tokens (light/dark), Tailwind v4/v3 theme
│   ├── sitemap.ts                # Dynamic XML sitemap for all 55 tools + static pages
│   ├── robots.ts                 # Robots.txt configuration
│   ├── tools/
│   │   ├── page.tsx              # All Tools directory with search & subcategory filters
│   │   └── [slug]/page.tsx       # Dynamic route for all 55 PDF tools (SSG + unique metadata)
│   ├── privacy/page.tsx          # Honest privacy architecture explanation
│   ├── terms/page.tsx            # Terms of service
│   └── contact/page.tsx          # Developer contact & support
├── components/
│   ├── layout/                   # Header, Footer, Navigation, MobileNavigation, ThemeToggle, Logo
│   ├── home/                     # Hero, SearchTools, FeaturedTools, RecentTools, CategoryGrid, SupportDeveloper
│   ├── tools/                    # ToolCard, ToolGrid, ToolLayout, FileUpload, FileList, ProcessingStatus, ResultPreview, DownloadButton, RelatedTools
│   └── ui/                       # Accessible reusable UI primitives (Button, Card, Input, Badge, Tabs, Modal, Alert)
├── features/
│   └── pdf/                      # Modular PDF tool workspaces & processors (lazy-loaded)
│       ├── editor/               # PDF Editor, PDF Studio
│       ├── viewer/               # PDF Viewer, PDF Presentation Mode
│       ├── compression/          # Compress PDF
│       ├── merge/                # Merge PDF, Merge Front and Back Scans
│       ├── split/                # Split PDF, Extract Pages, Extract Odd/Even
│       ├── pages/                # Delete Pages, Reorder, Rotate, Duplicate, Reverse, Organizer, Remove Blank/Range
│       ├── conversion/           # PDF to Images/JPG/PNG/WebP/Text/HTML, Screenshot, Extract Images
│       ├── metadata/             # Inspector, Remove Metadata, Size Analyzer, Structure, Counter, Dimensions, Version, Fonts, Attachments, Color Space, Word Counter
│       ├── security/             # Protect, Unlock, Change Password, Restrict Permissions, Redact, Flatten
│       ├── annotations/          # Annotator, Sign PDF, Watermark, Page Numbers, Header/Footer, Add Date, Bates Numbering
│       ├── comparison/           # PDF Compare
│       └── printing/             # N-up, Booklet, Crop, Resize, Margins
├── lib/
│   ├── pdf/                      # Core PDF engines (pdfjs loader, cantoo/pdf-lib helpers, mupdf wrapper, page range parser)
│   ├── file-validation/          # Magic-byte (%PDF-) validation, size limits, corruption/encryption detection
│   ├── downloads/                # Safe Blob URL creation, revocation, ZIP packaging
│   ├── search/                   # Instant fuzzy/alias search engine for tools
│   ├── seo/                      # Per-tool metadata, JSON-LD structured data, canonical URLs
│   └── utils/                    # Formatting, localStorage recent tools, classnames
├── data/
│   ├── categories.ts             # Active + Coming Soon categories
│   ├── tools.ts                  # 55 PDF tools registry
│   └── faq.ts                    # Tool-specific & general FAQs
├── types/
│   └── tool.ts                   # Shared TypeScript interfaces
└── tests/
    ├── unit/                     # Vitest unit tests
    ├── integration/              # Integration tests with real PDF fixtures
    └── e2e/                      # Playwright end-to-end tests
```

## 3. PDF Library Evaluation & Capability Matrix

| Capability | Primary Library | Notes & Limitations |
|---|---|---|
| Rendering pages to Canvas / Thumbnails / Images (JPG, PNG, WebP) | `pdfjs-dist` | Runs in browser via PDF.js Web Worker; accurate fonts, vectors, and form rendering. |
| Text extraction, Word count, Search, HTML export | `pdfjs-dist` | Extracts positioned text items (`getTextContent`) with coordinates and font info. |
| Merge, Split, Extract, Delete, Reorder, Rotate, Duplicate, Reverse, Interleave | `@cantoo/pdf-lib` | Pure JS, fast, preserves vector content & links where supported; dynamically imported. |
| Annotations, Text/Image overlay, Drawn Signature, Watermark, Page Numbers, Headers/Footers, Dates, Bates | `@cantoo/pdf-lib` | Note: Drawn signatures are visual appearance annotations/embeddings, NOT cryptographic X.509 digital signatures (explicitly disclosed). |
| Form Filling & Flattening | `@cantoo/pdf-lib` | Fills AcroForm text/checkbox/radio/dropdown fields and flattens via `form.flatten()`. XFA forms are flagged as unsupported. |
| Metadata Read & Removal | `@cantoo/pdf-lib` + `pdfjs-dist` | Clears Info dictionary AND deletes catalog `/Metadata` XMP stream. |
| Structure & Size Analysis, Font/ColorSpace Inspection | `@cantoo/pdf-lib` + `pdfjs-dist` | Enumerates indirect objects, stream byte sizes, operator lists, and font descriptors. |
| Attachment Extraction | `pdfjs-dist` | Uses `pdfDoc.getAttachments()` to extract embedded files into downloadable blobs / ZIP. |
| Encryption, Decryption, Password Change, Permission Restrictions | `@cantoo/pdf-lib` (AES-256) / `mupdf` WASM | Supports legitimate user/owner password protection and permission flags without server upload. Unknown passwords cannot and will not be bypassed. |
| Genuine Redaction | `mupdf` WASM (`applyRedactions`) / High-DPI Rasterized Rebuild | Permanently removes underlying text/graphics in redacted regions (not just black overlay rectangles). |
| PDF Compression | `mupdf` WASM / Image re-encoding + Stream optimization | Compresses streams, deduplicates objects, and optionally downsamples embedded images on-device. |

## 4. Security & Privacy Plan

- **Zero Server Storage**: No backend file upload endpoints. All processing runs in browser memory.
- **File Signature Validation**: Every uploaded file is checked for `%PDF-` header magic bytes within the first 1024 bytes, MIME type, and configurable size guardrails (with clear warnings for large files >100MB).
- **Memory Hygiene**: Object URLs (`URL.createObjectURL`) are tracked and revoked immediately on reset, unmount, or replacement.
- **No Sensitive Logging**: Passwords and document contents are never written to `console`, analytics, or `localStorage`.
- **Security Headers**: `next.config.ts` applies `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- **Honest Cryptography & Signature Messaging**:
  - Sign PDF explicitly clarifies that visual/drawn signatures are not cryptographic PKI digital signatures.
  - Unlock PDF requires the authorized password and never attempts brute-force or encryption bypass.

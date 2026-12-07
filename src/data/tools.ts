import type { ToolDefinition } from "@/types/tool";

export const PDF_TOOLS: ToolDefinition[] = [
  // =========================================================================
  // A. PDF Editor and Workspace (3)
  // =========================================================================
  {
    slug: "pdf-editor",
    name: "PDF Editor",
    shortDescription:
      "Edit PDFs in your browser: add text, images, drawn signatures, fill supported forms, and organize pages.",
    longDescription:
      "Upload any PDF and edit it directly inside your browser without uploading sensitive files. Add custom text blocks, insert PNG/JPG images, draw your signature, fill standard AcroForm fields, and rotate or delete pages before exporting a clean PDF.",
    category: "pdf",
    subcategory: "editor-workspace",
    route: "/tools/pdf-editor",
    keywords: ["edit pdf", "add text to pdf", "fill pdf form", "pdf editor online"],
    aliases: ["modify pdf", "write on pdf", "type on pdf", "edit document"],
    icon: "FileEdit",
    featured: true,
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF file by clicking or dragging it into the dropzone.",
      "Choose an editing tool (Text, Image, Signature, Form Fill, or Page Actions) and click on the page.",
      "Adjust placement, font size, color, or page rotation in the live preview.",
      "Click Export Edited PDF to process and download your updated document.",
    ],
    faqs: [
      {
        question: "Can I edit existing embedded text paragraphs?",
        answer:
          "You can add new text, images, signatures, cover-up boxes, and fill standard AcroForm fields. Direct reflowing of arbitrary existing PDF text blocks is not supported without converting the document.",
      },
      {
        question: "Are my documents uploaded to a server?",
        answer:
          "No. All rendering and PDF modifications run locally in your browser memory.",
      },
    ],
    limitations: [
      "Dynamic XFA forms are not supported; standard AcroForm fields are supported.",
      "Existing embedded text cannot be reflowed in-place like a word processor.",
    ],
    relatedSlugs: ["pdf-studio", "pdf-annotate", "pdf-sign", "pdf-viewer"],
  },
  {
    slug: "pdf-studio",
    name: "PDF Studio",
    shortDescription:
      "All-in-one PDF workspace to organize, annotate, sign, watermark, and manage pages in one flow.",
    longDescription:
      "A unified workspace combining multi-page organization, annotations, drawn signatures, watermarking, and page rotation/deletion so you can complete multi-step PDF workflows in a single pass.",
    category: "pdf",
    subcategory: "editor-workspace",
    route: "/tools/pdf-studio",
    keywords: ["pdf studio", "all in one pdf", "pdf workspace", "manage pdf"],
    aliases: ["complete pdf tool", "pdf suite", "workspace"],
    icon: "LayoutGrid",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Load a PDF into the studio workspace.",
      "Switch between Organize, Annotate, Sign, and Watermark tabs.",
      "Preview your combined changes across thumbnails and the active canvas.",
      "Export the final PDF in one click.",
    ],
    faqs: [
      {
        question: "How is PDF Studio different from PDF Editor?",
        answer:
          "PDF Studio brings page organization, watermarking, annotations, and signing together in one multi-tab workspace so you do not need to export between steps.",
      },
    ],
    limitations: ["Very large PDFs (150+ MB) may be limited by available browser memory."],
    relatedSlugs: ["pdf-editor", "pdf-organizer", "pdf-watermark", "pdf-sign"],
  },
  {
    slug: "pdf-viewer",
    name: "PDF Viewer",
    shortDescription:
      "Fast, distraction-free PDF reader with zoom, page navigation, text search, and full-screen mode.",
    longDescription:
      "Open and read PDF documents privately in your browser with crisp rendering, zoom controls, thumbnail jump, live text search with match highlighting, and full-screen reading mode.",
    category: "pdf",
    subcategory: "editor-workspace",
    route: "/tools/pdf-viewer",
    keywords: ["pdf viewer", "read pdf", "search pdf text", "open pdf"],
    aliases: ["pdf reader", "view document", "find in pdf"],
    icon: "Eye",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Select or drop a PDF file to open it immediately.",
      "Use the toolbar to zoom, jump to pages, or search for keywords.",
      "Toggle full-screen mode for focused reading or download the original copy.",
    ],
    faqs: [
      {
        question: "Can I search text inside scanned PDFs?",
        answer:
          "Text search works on PDFs that contain selectable text. Scanned image-only PDFs do not have a text layer unless OCR was previously applied.",
      },
    ],
    limitations: ["Text search requires an embedded text layer in the PDF."],
    relatedSlugs: ["pdf-presentation", "pdf-editor", "pdf-to-text"],
  },

  // =========================================================================
  // B. PDF Compression and Organization (10)
  // =========================================================================
  {
    slug: "pdf-compress",
    name: "Compress PDF",
    shortDescription:
      "Reduce PDF file size locally using stream compression, object deduplication, and optional image optimization.",
    longDescription:
      "Shrink oversized PDFs right in your browser. Choose between lossless structure compression (stream compression and object cleanup) or balanced/strong image optimization for scanned and photo-heavy documents.",
    category: "pdf",
    subcategory: "compression-organization",
    route: "/tools/pdf-compress",
    keywords: ["compress pdf", "reduce pdf size", "shrink pdf", "optimize pdf"],
    aliases: ["reduce file size", "make pdf smaller", "pdf compressor", "squeeze pdf"],
    icon: "Minimize2",
    featured: true,
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload the PDF you want to compress.",
      "Select a compression preset: Lossless Structural, Balanced, or Maximum Compression.",
      "Click Compress PDF and review the original vs. compressed size.",
      "Download your smaller PDF.",
    ],
    faqs: [
      {
        question: "Why do some PDFs shrink dramatically while others shrink less?",
        answer:
          "PDFs containing uncompressed images or redundant objects compress heavily. Already-compressed vector-only PDFs have less redundant data to remove.",
      },
      {
        question: "Does Balanced or Maximum mode affect text sharpness?",
        answer:
          "Lossless Structural mode preserves 100% of vector text and images. Maximum mode re-renders pages at a lower DPI if needed to guarantee size reduction, which converts vector text on those pages into raster images.",
      },
    ],
    limitations: [
      "Maximum rasterization preset converts pages to compressed JPEG images to achieve aggressive size reduction.",
    ],
    relatedSlugs: ["pdf-size-analyzer", "pdf-remove-metadata", "pdf-merge"],
  },
  {
    slug: "pdf-merge",
    name: "Merge PDF",
    shortDescription:
      "Combine multiple PDF files into a single document with drag-and-drop ordering and live page counts.",
    longDescription:
      "Join two or more PDF files in any order you choose. Drag to reorder files before merging, inspect page counts for each file, and download one clean combined PDF.",
    category: "pdf",
    subcategory: "compression-organization",
    route: "/tools/pdf-merge",
    keywords: ["merge pdf", "combine pdf", "join pdf", "append pdf"],
    aliases: ["combine pdf", "join pdfs", "merge documents", "put pdfs together"],
    icon: "Merge",
    featured: true,
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    multipleFiles: true,
    howToSteps: [
      "Upload two or more PDF files.",
      "Drag files or use the up/down arrows to arrange the merge order.",
      "Click Merge PDF to combine all pages into a single file.",
      "Preview the page count and download your merged PDF.",
    ],
    faqs: [
      {
        question: "Is there a limit on how many PDFs I can merge?",
        answer:
          "You can merge dozens of PDFs at once, constrained only by your device's available browser memory.",
      },
    ],
    limitations: ["Password-protected PDFs must be unlocked before merging."],
    relatedSlugs: ["pdf-interleave", "pdf-split", "pdf-organizer"],
  },
  {
    slug: "pdf-split",
    name: "Split PDF",
    shortDescription:
      "Split a PDF into individual pages, fixed-size chunks, or custom page ranges and download as PDF or ZIP.",
    longDescription:
      "Break a multi-page PDF into separate files by page ranges, every N pages, or one file per page. Download any single part or grab all parts bundled in a ZIP archive.",
    category: "pdf",
    subcategory: "compression-organization",
    route: "/tools/pdf-split",
    keywords: ["split pdf", "divide pdf", "separate pdf pages", "cut pdf"],
    aliases: ["break pdf", "split pages", "separate pdf"],
    icon: "Scissors",
    featured: true,
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload a multi-page PDF document.",
      "Choose Split by Every Page, Split Every N Pages, or Custom Ranges (e.g. 1-3, 4-6).",
      "Click Split PDF to generate the output files.",
      "Download individual PDFs or download all parts as a ZIP archive.",
    ],
    faqs: [
      {
        question: "How do I enter custom ranges?",
        answer:
          "Separate ranges with commas, such as 1-3, 4-7, 8. Each group becomes its own output PDF.",
      },
    ],
    limitations: ["Single-page PDFs cannot be split into smaller page groups."],
    relatedSlugs: ["pdf-extract", "pdf-delete-pages", "pdf-extract-odd-even"],
  },
  {
    slug: "pdf-extract",
    name: "Extract Pages",
    shortDescription:
      "Select specific pages visually or by range and save them as a brand-new PDF document.",
    longDescription:
      "Pick only the pages you need from a large PDF using clickable page thumbnails or range notation, and export them into a clean new PDF without altering your original file.",
    category: "pdf",
    subcategory: "compression-organization",
    route: "/tools/pdf-extract",
    keywords: ["extract pdf pages", "save selected pages", "pull pages from pdf"],
    aliases: ["get pages from pdf", "copy pages", "export pages"],
    icon: "FileOutput",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF and inspect the page thumbnails.",
      "Click pages to select them or enter a page range (e.g. 1, 3-5).",
      "Click Extract Pages and download the new PDF.",
    ],
    faqs: [
      {
        question: "Does extracting pages modify my original PDF?",
        answer:
          "No. A new PDF containing only your selected pages is created while your original stays untouched.",
      },
    ],
    limitations: ["Encrypted PDFs must be unlocked first."],
    relatedSlugs: ["pdf-split", "pdf-delete-pages", "pdf-extract-odd-even"],
  },
  {
    slug: "pdf-delete-pages",
    name: "Delete Pages",
    shortDescription:
      "Remove unwanted pages from a PDF using visual thumbnails or page numbers.",
    longDescription:
      "Quickly strip cover sheets, blank pages, or outdated sections from any PDF. Click thumbnails to mark pages for removal or enter page numbers to delete.",
    category: "pdf",
    subcategory: "compression-organization",
    route: "/tools/pdf-delete-pages",
    keywords: ["delete pdf pages", "remove pages from pdf", "drop pdf pages"],
    aliases: ["remove pages", "erase pages", "delete page"],
    icon: "Trash2",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF file.",
      "Click the pages you want to delete or type page ranges.",
      "Click Apply Changes and download the cleaned PDF.",
    ],
    faqs: [
      {
        question: "What happens if I mark all pages for deletion?",
        answer:
          "At least one page must remain in a valid PDF; the tool warns you before processing if all pages are selected.",
      },
    ],
    limitations: ["At least one page must remain in the output PDF."],
    relatedSlugs: ["pdf-delete-blank", "pdf-extract", "pdf-organizer"],
  },
  {
    slug: "pdf-reorder",
    name: "Reorder Pages",
    shortDescription:
      "Drag and drop PDF page thumbnails to rearrange the exact page sequence.",
    longDescription:
      "Fix out-of-order scans or reorganize report sections effortlessly. Drag page thumbnails into any sequence or use quick move buttons, then export the reordered PDF.",
    category: "pdf",
    subcategory: "compression-organization",
    route: "/tools/pdf-reorder",
    keywords: ["reorder pdf pages", "rearrange pdf", "sort pdf pages", "move pages"],
    aliases: ["change page order", "rearrange pages", "shuffle pages"],
    icon: "ArrowUpDown",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF to view page thumbnails.",
      "Drag and drop pages (or use arrow buttons on mobile) to set the new order.",
      "Click Save New Order and download your PDF.",
    ],
    faqs: [
      {
        question: "Does this work well on mobile touchscreens?",
        answer:
          "Yes. Every page card includes accessible move-earlier and move-later buttons in addition to drag-and-drop.",
      },
    ],
    limitations: ["None for standard PDFs."],
    relatedSlugs: ["pdf-organizer", "pdf-reverse", "pdf-rotate"],
  },
  {
    slug: "pdf-rotate",
    name: "Rotate Pages",
    shortDescription:
      "Rotate all pages or individual pages by 90°, 180°, or 270° with instant thumbnail preview.",
    longDescription:
      "Fix sideways or upside-down scans cleanly. Rotate the entire document or adjust individual pages by 90° left, 90° right, or 180° and save permanently.",
    category: "pdf",
    subcategory: "compression-organization",
    route: "/tools/pdf-rotate",
    keywords: ["rotate pdf", "turn pdf pages", "fix upside down pdf", "orientation"],
    aliases: ["flip pdf", "rotate page", "portrait to landscape"],
    icon: "RotateCw",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Rotate individual pages from their thumbnail controls or apply a global rotation.",
      "Click Save Rotated PDF and download the updated file.",
    ],
    faqs: [
      {
        question: "Are page rotations permanent when opened in other viewers?",
        answer:
          "Yes, the updated PDF page rotation metadata is written permanently to each page dictionary.",
      },
    ],
    limitations: ["Rotation updates page orientation metadata in 90-degree increments."],
    relatedSlugs: ["pdf-organizer", "pdf-crop", "pdf-resize"],
  },
  {
    slug: "pdf-duplicate",
    name: "Duplicate Pages",
    shortDescription:
      "Clone specific pages one or more times inside your PDF document.",
    longDescription:
      "Need multiple copies of a form sheet, label, or divider page? Select any pages, choose how many copies to insert, and generate the updated PDF.",
    category: "pdf",
    subcategory: "compression-organization",
    route: "/tools/pdf-duplicate",
    keywords: ["duplicate pdf pages", "clone pdf page", "copy pdf page"],
    aliases: ["repeat pages", "multiply page", "copy page in pdf"],
    icon: "CopyPlus",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Select the pages to duplicate and set the number of copies.",
      "Choose whether copies appear adjacent to each page or appended at the end, then export.",
    ],
    faqs: [
      {
        question: "Will duplicated pages significantly increase file size?",
        answer:
          "When copying pages within a PDF, shared resources can add moderate size depending on embedded fonts and images.",
      },
    ],
    limitations: ["Maximum copy multiplier is capped at 50 per page for memory safety."],
    relatedSlugs: ["pdf-organizer", "pdf-reorder", "pdf-merge"],
  },
  {
    slug: "pdf-reverse",
    name: "Reverse Pages",
    shortDescription:
      "Flip the entire page sequence of a PDF from back to front in one click.",
    longDescription:
      "Quickly fix documents scanned in reverse stack order by flipping all pages (e.g., 10-9-...-1) into proper reading order.",
    category: "pdf",
    subcategory: "compression-organization",
    route: "/tools/pdf-reverse",
    keywords: ["reverse pdf pages", "flip pdf order", "invert page order"],
    aliases: ["backwards pdf", "reverse scan order"],
    icon: "ArrowDownUp",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Preview the reversed page order.",
      "Click Reverse Pages and download the result.",
    ],
    faqs: [
      {
        question: "Does Reverse Pages rotate the content upside down?",
        answer:
          "No, it reverses the order of pages (last page becomes first), keeping each page upright.",
      },
    ],
    limitations: ["Requires a PDF with at least 2 pages to see a change."],
    relatedSlugs: ["pdf-reorder", "pdf-interleave", "pdf-organizer"],
  },
  {
    slug: "pdf-organizer",
    name: "Page Organizer",
    shortDescription:
      "Complete visual page manager to reorder, rotate, duplicate, delete, and insert blank pages.",
    longDescription:
      "Manage every page of your PDF on a visual grid. Drag to reorder, rotate individual pages, duplicate important sheets, remove unwanted pages, or insert blank divider pages.",
    category: "pdf",
    subcategory: "compression-organization",
    route: "/tools/pdf-organizer",
    keywords: ["pdf page organizer", "manage pdf pages", "insert blank page"],
    aliases: ["organize pdf", "arrange pages", "page manager"],
    icon: "Grid",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF to render all page thumbnails.",
      "Reorder, rotate, duplicate, delete, or insert blank pages using each card's controls.",
      "Click Export Organized PDF to download the final document.",
    ],
    faqs: [
      {
        question: "Can I add a blank page between sections?",
        answer:
          "Yes, click the insert blank page button after any page card to add a matching-size blank page.",
      },
    ],
    limitations: ["Very large documents render thumbnails progressively to stay responsive."],
    relatedSlugs: ["pdf-reorder", "pdf-rotate", "pdf-delete-pages"],
  },

  // =========================================================================
  // C. PDF Annotation and Conversion (11)
  // =========================================================================
  {
    slug: "pdf-annotate",
    name: "PDF Annotator",
    shortDescription:
      "Highlight areas, draw freehand ink, add shapes, sticky comments, and text callouts on any PDF.",
    longDescription:
      "Mark up study notes, review contracts, or highlight key sections directly in your browser. Draw freehand ink, place translucent highlights, add rectangles/arrows, and type text notes.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-annotate",
    keywords: ["annotate pdf", "highlight pdf", "draw on pdf", "markup pdf"],
    aliases: ["pdf markup", "comment on pdf", "pen tool pdf"],
    icon: "Highlighter",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF to open the annotation canvas.",
      "Select Highlight, Freehand Pen, Rectangle, or Text Note and pick your color.",
      "Draw or click directly on the page preview.",
      "Click Save Annotated PDF to download the marked-up file.",
    ],
    faqs: [
      {
        question: "Are annotations embedded permanently in the downloaded PDF?",
        answer:
          "Yes, your highlights, shapes, ink strokes, and text notes are drawn directly onto the PDF pages.",
      },
    ],
    limitations: ["Annotations are flattened into page graphics on export."],
    relatedSlugs: ["pdf-editor", "pdf-sign", "pdf-redact"],
  },
  {
    slug: "pdf-sign",
    name: "Sign PDF",
    shortDescription:
      "Draw, type, or upload a visual signature and place it cleanly on any PDF page.",
    longDescription:
      "Sign agreements, forms, and letters quickly without printing. Create a smooth hand-drawn signature, generate a typed script signature, or upload a transparent signature image and place it onto your PDF.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-sign",
    keywords: ["sign pdf", "electronic signature", "draw signature pdf"],
    aliases: ["sign document", "add signature", "e-sign pdf"],
    icon: "PenTool",
    featured: true,
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload the PDF you need to sign.",
      "Create your signature by drawing, typing, or uploading an image.",
      "Click on the target PDF page to position and resize your signature.",
      "Click Download Signed PDF.",
    ],
    faqs: [
      {
        question: "Is this a cryptographic PKI digital signature?",
        answer:
          "No. This tool places a visual electronic signature image onto your PDF. It does not apply an X.509 cryptographic certificate or tamper-evident PKI digital signature.",
      },
    ],
    limitations: [
      "Visual signature only — not a cryptographic X.509 certificate-based digital signature.",
    ],
    relatedSlugs: ["pdf-editor", "pdf-add-date", "pdf-flatten"],
  },
  {
    slug: "pdf-to-images",
    name: "PDF to Images",
    shortDescription:
      "Convert PDF pages into high-resolution PNG, JPG, or WebP images and download individually or as a ZIP.",
    longDescription:
      "Render every page or a selected range of a PDF into crisp raster images. Choose output format (PNG, JPG, WebP), resolution scale (1x, 2x, 3x), and download individual images or a single ZIP archive.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-to-images",
    keywords: ["pdf to images", "pdf to picture", "convert pdf to image"],
    aliases: ["convert pdf to picture", "pdf pages to images", "rasterize pdf"],
    icon: "Images",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF file.",
      "Select image format (PNG, JPG, or WebP), DPI scale, and page range.",
      "Click Convert to Images and preview every rendered page.",
      "Download individual images or Download All as ZIP.",
    ],
    faqs: [
      {
        question: "Which format should I pick?",
        answer:
          "Use PNG for sharp text and diagrams, JPG for smaller file sizes, and WebP for modern web compression.",
      },
    ],
    limitations: ["High 3x scale on many pages uses more browser memory."],
    relatedSlugs: ["pdf-to-jpg", "pdf-to-png", "pdf-to-webp", "pdf-screenshot"],
  },
  {
    slug: "pdf-to-text",
    name: "PDF to Text",
    shortDescription:
      "Extract clean, readable plain text from PDF pages with one-click copy and TXT download.",
    longDescription:
      "Pull all selectable text out of any PDF document, organized by page. Copy the extracted text straight to your clipboard or download it as a UTF-8 `.txt` file.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-to-text",
    keywords: ["pdf to text", "extract text from pdf", "pdf to txt"],
    aliases: ["copy text from pdf", "get text from pdf", "read pdf text"],
    icon: "FileText",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF file.",
      "Choose whether to include page separators.",
      "Click Extract Text to view the full output.",
      "Copy to clipboard or download as a `.txt` file.",
    ],
    faqs: [
      {
        question: "Why did a scanned PDF return no text?",
        answer:
          "Scanned PDFs store page pictures rather than text characters. This tool extracts embedded text layers and does not run OCR.",
      },
    ],
    limitations: ["Does not perform OCR on image-only scanned PDFs."],
    relatedSlugs: ["pdf-word-counter", "pdf-to-html", "pdf-viewer"],
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    shortDescription:
      "Convert PDF pages to lightweight JPG photos with adjustable quality and resolution.",
    longDescription:
      "Turn PDF pages into universally compatible JPEG images with custom quality and DPI scaling. Preview every page and download individually or as a ZIP.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-to-jpg",
    keywords: ["pdf to jpg", "pdf to jpeg", "convert pdf to jpg"],
    aliases: ["convert pdf to picture", "save pdf as jpg", "pdf jpeg"],
    icon: "FileImage",
    featured: true,
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF document.",
      "Choose JPG quality (60%-100%) and resolution scale.",
      "Click Convert to JPG.",
      "Download single images or the full ZIP package.",
    ],
    faqs: [
      {
        question: "Are transparent backgrounds supported in JPG?",
        answer:
          "JPG does not support transparency; PDF pages are rendered onto a crisp white background.",
      },
    ],
    limitations: ["JPG uses lossy compression; choose PNG for lossless text."],
    relatedSlugs: ["pdf-to-png", "pdf-to-webp", "pdf-to-images"],
  },
  {
    slug: "pdf-to-png",
    name: "PDF to PNG",
    shortDescription:
      "Convert PDF pages into lossless, crystal-clear PNG images at up to 3x resolution.",
    longDescription:
      "Export sharp, lossless PNG images from your PDF documents—ideal for slides, diagrams, receipts, and crisp typography.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-to-png",
    keywords: ["pdf to png", "convert pdf to png", "lossless pdf image"],
    aliases: ["convert pdf to picture", "save pdf as png", "high res pdf png"],
    icon: "Image",
    featured: true,
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Select resolution scale (1x, 2x, or 3x) and page range.",
      "Click Convert to PNG.",
      "Download any page or grab all PNGs in a ZIP file.",
    ],
    faqs: [
      {
        question: "Why are PNG files larger than JPG?",
        answer:
          "PNG uses lossless compression, preserving razor-sharp edges around text and lines without compression artifacts.",
      },
    ],
    limitations: ["Higher DPI scales generate larger PNG files."],
    relatedSlugs: ["pdf-to-jpg", "pdf-to-webp", "pdf-to-images"],
  },
  {
    slug: "pdf-to-webp",
    name: "PDF to WebP",
    shortDescription:
      "Convert PDF pages into modern, web-optimized WebP images for faster websites.",
    longDescription:
      "Export your PDF pages in Google's modern WebP format, delivering smaller file sizes than PNG and JPG while maintaining sharp clarity.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-to-webp",
    keywords: ["pdf to webp", "convert pdf to webp", "web optimized pdf image"],
    aliases: ["save pdf as webp", "pdf webp converter"],
    icon: "Globe",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF file.",
      "Adjust WebP quality and resolution scale.",
      "Click Convert to WebP and download individual images or a ZIP.",
    ],
    faqs: [
      {
        question: "Do all modern browsers support WebP?",
        answer:
          "Yes, Chrome, Edge, Firefox, and Safari all support WebP image export and viewing.",
      },
    ],
    limitations: ["Older image viewers from prior decades may not open `.webp` natively."],
    relatedSlugs: ["pdf-to-jpg", "pdf-to-png", "pdf-to-images"],
  },
  {
    slug: "pdf-to-html",
    name: "PDF to HTML",
    shortDescription:
      "Convert PDF text and structured pages into a clean, responsive HTML document.",
    longDescription:
      "Extract paragraphs, headings, and page sections from a text-based PDF into clean, semantic HTML with embedded styling ready for web publishing or inspection.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-to-html",
    keywords: ["pdf to html", "convert pdf to web page", "export pdf html"],
    aliases: ["pdf to webpage", "html export"],
    icon: "Code",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Choose whether to include embedded styling and page dividers.",
      "Click Convert to HTML to preview the rendered output and source code.",
      "Copy the HTML or download the `.html` file.",
    ],
    faqs: [
      {
        question: "Does it preserve exact pixel-for-pixel DTP layouts?",
        answer:
          "It prioritizes clean, readable semantic HTML text blocks grouped by page and line flow rather than rigid absolute-positioned spans.",
      },
    ],
    limitations: [
      "Complex multi-column magazine layouts are simplified into readable HTML sections; scanned PDFs yield empty text.",
    ],
    relatedSlugs: ["pdf-to-text", "pdf-word-counter", "pdf-viewer"],
  },
  {
    slug: "pdf-presentation",
    name: "PDF Presentation Mode",
    shortDescription:
      "Present any PDF in a distraction-free, full-screen slideshow with keyboard navigation.",
    longDescription:
      "Turn lecture slides, pitch decks, or portfolios saved as PDFs into an instant full-screen presentation with arrow-key navigation, page jump, and slide counter.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-presentation",
    keywords: ["pdf presentation", "pdf slideshow", "present pdf fullscreen"],
    aliases: ["slideshow mode", "pitch deck pdf", "fullscreen slides"],
    icon: "Presentation",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your slide deck PDF.",
      "Use Next/Previous or keyboard arrow keys to step through slides.",
      "Click Enter Fullscreen for distraction-free presenting.",
    ],
    faqs: [
      {
        question: "What keyboard shortcuts are supported?",
        answer:
          "Use Right/Down/Space for next slide, Left/Up for previous slide, and F for full-screen.",
      },
    ],
    limitations: ["Audio/video transitions from PowerPoint are not present inside PDF files."],
    relatedSlugs: ["pdf-viewer", "pdf-screenshot", "pdf-to-images"],
  },
  {
    slug: "pdf-screenshot",
    name: "PDF Screenshot",
    shortDescription:
      "Capture a crisp high-DPI snapshot of any single PDF page and copy or download it.",
    longDescription:
      "Need just one high-resolution screenshot of a specific page, chart, or certificate inside a PDF? Pick the page, choose resolution, and copy to clipboard or save as PNG.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-screenshot",
    keywords: ["pdf screenshot", "snapshot pdf page", "capture pdf page"],
    aliases: ["screenshot pdf", "picture of pdf page"],
    icon: "Camera",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF and select the page you want to capture.",
      "Pick 1x, 2x, or 3x clarity.",
      "Click Capture Screenshot to preview, copy to clipboard, or download PNG.",
    ],
    faqs: [
      {
        question: "Can I copy the screenshot directly to my clipboard?",
        answer:
          "Yes, when your browser grants clipboard image access, a one-click Copy Image button copies the PNG directly.",
      },
    ],
    limitations: ["Clipboard image copy requires a modern browser supporting ClipboardItem."],
    relatedSlugs: ["pdf-to-png", "pdf-to-images", "pdf-viewer"],
  },
  {
    slug: "pdf-images",
    name: "Extract PDF Images",
    shortDescription:
      "Extract embedded raster images directly from inside a PDF without screenshotting the whole page.",
    longDescription:
      "Scan the internal image XObjects inside a PDF document and extract embedded photos and graphics individually or as a ZIP archive.",
    category: "pdf",
    subcategory: "annotation-conversion",
    route: "/tools/pdf-images",
    keywords: ["extract pdf images", "pull photos from pdf", "rip images from pdf"],
    aliases: ["get images from pdf", "extract pictures", "pdf embedded images"],
    icon: "ImageDown",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF file.",
      "Click Scan & Extract Images to inspect embedded raster image objects.",
      "Preview extracted images and download individually or as a ZIP.",
    ],
    faqs: [
      {
        question: "Does this extract vector icons or text?",
        answer:
          "No, it extracts embedded raster image streams (like JPEG, PNG/flate bitmaps). To turn whole vector pages into images, use PDF to Images.",
      },
    ],
    limitations: [
      "Vector drawings and text are not raster images; some exotic CMYK/JBIG2 color encodings are decoded via PDF.js canvas fallback.",
    ],
    relatedSlugs: ["pdf-to-images", "pdf-to-png", "pdf-size-analyzer"],
  },

  // =========================================================================
  // D. PDF Metadata and Analysis (11)
  // =========================================================================
  {
    slug: "pdf-inspector",
    name: "PDF Metadata",
    shortDescription:
      "Inspect document title, author, subject, keywords, creator, producer, and creation dates.",
    longDescription:
      "View all standard Info dictionary properties and XMP metadata embedded inside a PDF in a clean table, and export the metadata report as JSON.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-inspector",
    keywords: ["pdf metadata", "inspect pdf properties", "view pdf author"],
    aliases: ["pdf info", "check metadata", "document properties"],
    icon: "Info",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF file.",
      "Review the extracted document properties and XMP metadata table.",
      "Optionally download the metadata report as JSON.",
    ],
    faqs: [
      {
        question: "What metadata can a PDF store?",
        answer:
          "PDFs commonly store Title, Author, Subject, Keywords, Creator application, Producer library, Creation Date, Modification Date, and XMP XML packets.",
      },
    ],
    limitations: ["Encrypted PDFs require unlocking before metadata can be read."],
    relatedSlugs: ["pdf-remove-metadata", "pdf-structure", "pdf-version"],
  },
  {
    slug: "pdf-remove-metadata",
    name: "Remove PDF Metadata",
    shortDescription:
      "Scrub author, title, software producer, timestamps, and XMP metadata for privacy.",
    longDescription:
      "Clean identifying metadata before sharing sensitive documents. Clears Info dictionary fields (Author, Title, Creator, Producer, Dates) and strips the catalog `/Metadata` XMP stream.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-remove-metadata",
    keywords: ["remove pdf metadata", "scrub pdf", "strip pdf author", "clean pdf"],
    aliases: ["clear metadata", "anonymize pdf", "delete pdf properties"],
    icon: "Eraser",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF to inspect existing metadata.",
      "Click Scrub All Metadata to clear Info fields and remove XMP streams.",
      "Download your anonymized PDF.",
    ],
    faqs: [
      {
        question: "Does removing metadata alter visible page content?",
        answer:
          "No, all visible pages, text, and graphics stay intact while hidden metadata fields are cleared.",
      },
    ],
    limitations: [
      "Does not remove visible names or text printed on the pages themselves — use Redact PDF for visible content.",
    ],
    relatedSlugs: ["pdf-inspector", "pdf-redact", "pdf-flatten"],
  },
  {
    slug: "pdf-size-analyzer",
    name: "PDF Size Analyzer",
    shortDescription:
      "Analyze what makes your PDF large: images, fonts, page content streams, and metadata breakdown.",
    longDescription:
      "Inspect internal indirect PDF objects to see how bytes are distributed across embedded images, fonts, content streams, metadata, and overhead.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-size-analyzer",
    keywords: ["pdf size analyzer", "why is pdf so big", "pdf byte breakdown"],
    aliases: ["analyze pdf size", "audit pdf size", "inspect pdf size"],
    icon: "PieChart",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "View the breakdown table of Images, Fonts, Content Streams, Metadata, and Other Objects.",
      "Export the size analysis report or jump straight to Compress PDF.",
    ],
    faqs: [
      {
        question: "How does it measure component sizes?",
        answer:
          "It enumerates internal PDF indirect streams and dictionaries and sums their encoded stream byte lengths by object subtype.",
      },
    ],
    limitations: ["Cross-reference table and container overhead are grouped under structural overhead."],
    relatedSlugs: ["pdf-compress", "pdf-structure", "pdf-images"],
  },
  {
    slug: "pdf-structure",
    name: "PDF Structure Inspector",
    shortDescription:
      "Examine internal PDF object counts, streams, annotations, forms, outlines, and catalog flags.",
    longDescription:
      "Technical inspector for developers and auditors showing indirect object counts, pages, AcroForm fields, annotations, embedded files, outlines/bookmarks, and catalog entries.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-structure",
    keywords: ["pdf structure", "pdf object inspector", "pdf catalog", "acroform check"],
    aliases: ["inspect pdf objects", "pdf internals", "debug pdf"],
    icon: "Network",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload any PDF file.",
      "Inspect structural counts, catalog keys, form fields, and page tree details.",
      "Export the structural JSON summary if needed.",
    ],
    faqs: [
      {
        question: "Who is PDF Structure Inspector built for?",
        answer:
          "Developers, QA engineers, and document specialists verifying AcroForms, bookmarks, XMP streams, and object counts.",
      },
    ],
    limitations: ["Read-only structural inspection."],
    relatedSlugs: ["pdf-size-analyzer", "pdf-inspector", "pdf-version"],
  },
  {
    slug: "pdf-page-counter",
    name: "PDF Page Counter",
    shortDescription:
      "Quickly count pages across one or multiple PDF files with instant batch totals.",
    longDescription:
      "Drop one or dozens of PDFs to count pages instantly across every file, see per-file sizes, and get a grand total page count with CSV export.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-page-counter",
    keywords: ["pdf page counter", "count pdf pages", "batch page count"],
    aliases: ["how many pages in pdf", "total pdf pages"],
    icon: "Hash",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    multipleFiles: true,
    howToSteps: [
      "Upload one or multiple PDF files.",
      "View each file's exact page count and file size in the summary table.",
      "Copy or export the table as CSV.",
    ],
    faqs: [
      {
        question: "Can I count pages for multiple PDFs at once?",
        answer:
          "Yes, drop multiple PDFs together to get both per-file counts and a combined total.",
      },
    ],
    limitations: ["Encrypted PDFs require unlocking to read their page tree."],
    relatedSlugs: ["pdf-word-counter", "pdf-page-dimensions", "pdf-inspector"],
  },
  {
    slug: "pdf-page-dimensions",
    name: "PDF Page Dimensions",
    shortDescription:
      "Check exact page widths, heights (pt, mm, in), standard paper match, and orientation per page.",
    longDescription:
      "Audit every page's MediaBox and CropBox dimensions in points, millimeters, and inches, detect A4/Letter/Legal paper matches, and spot mixed portrait/landscape pages.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-page-dimensions",
    keywords: ["pdf page size", "pdf dimensions", "check a4 or letter", "mediabox"],
    aliases: ["page sizes", "check pdf dimensions", "paper size checker"],
    icon: "Ruler",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Inspect the per-page table showing width, height, units, orientation, and detected paper format.",
      "Switch units between Points, Millimeters, and Inches.",
    ],
    faqs: [
      {
        question: "What is the difference between MediaBox and CropBox?",
        answer:
          "MediaBox defines the full physical page boundary, while CropBox defines the visible printable region displayed by PDF viewers.",
      },
    ],
    limitations: ["None for standard unencrypted PDFs."],
    relatedSlugs: ["pdf-resize", "pdf-crop", "pdf-page-counter"],
  },
  {
    slug: "pdf-version",
    name: "PDF Version Checker",
    shortDescription:
      "Check PDF specification version (1.3 to 2.0), linearization status, encryption, and PDF/A hints.",
    longDescription:
      "Verify the PDF header version, catalog `/Version` override, encryption dictionary presence, AcroForm/XFA presence, and PDF/A archival metadata markers.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-version",
    keywords: ["pdf version checker", "check pdf 1.7", "pdf 2.0", "pdfa check"],
    aliases: ["pdf version", "which pdf version", "check linearization"],
    icon: "FileCheck2",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF file.",
      "View the detected PDF header version, catalog version, encryption status, and PDF/A indicators.",
    ],
    faqs: [
      {
        question: "Does this perform full ISO PDF/A-1b validation?",
        answer:
          "It checks PDF/A XMP identification markers and common structural indicators, not a full VeraPDF compliance audit.",
      },
    ],
    limitations: ["PDF/A detection checks metadata markers rather than full ISO schema validation."],
    relatedSlugs: ["pdf-structure", "pdf-inspector", "pdf-color-space"],
  },
  {
    slug: "pdf-fonts",
    name: "PDF Font Inspector",
    shortDescription:
      "List fonts referenced in a PDF, including font type, embedding status, and pages used.",
    longDescription:
      "Inspect font dictionaries across your PDF to see font names, subset prefixes, font types (Type1, TrueType, Type0/CID), and whether fonts appear embedded.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-fonts",
    keywords: ["pdf font inspector", "check pdf fonts", "embedded fonts pdf"],
    aliases: ["find fonts in pdf", "list fonts", "what font is in pdf"],
    icon: "Type",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Review the table of detected fonts, types, embedding status, and page occurrences.",
    ],
    faqs: [
      {
        question: "Why do some font names start with six random letters like ABCDEE+?",
        answer:
          "PDF generators prepend a 6-character subset tag when only the glyphs used in the document are embedded to save space.",
      },
    ],
    limitations: ["Text converted to outlines or raster images no longer has font entries."],
    relatedSlugs: ["pdf-structure", "pdf-color-space", "pdf-size-analyzer"],
  },
  {
    slug: "pdf-attachments",
    name: "PDF Attachment Extractor",
    shortDescription:
      "Detect and extract files embedded inside a PDF (e.g. XML invoices, spreadsheets, documents).",
    longDescription:
      "Inspect PDF embedded file attachments and portfolio items using PDF.js attachment parsing, and download each embedded file individually or as a ZIP archive.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-attachments",
    keywords: ["extract pdf attachments", "embedded files pdf", "pdf portfolio"],
    aliases: ["pdf attachments", "get embedded files", "save pdf attachments"],
    icon: "Paperclip",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload a PDF file to scan for embedded attachments.",
      "Review detected filenames, descriptions, and sizes.",
      "Download any attachment individually or all attachments as a ZIP.",
    ],
    faqs: [
      {
        question: "Are attachments executed or opened automatically?",
        answer:
          "Never. Embedded files are strictly extracted as raw downloadable blobs and never executed in the browser.",
      },
    ],
    limitations: ["If a PDF has no embedded attachments, an empty state is shown cleanly."],
    relatedSlugs: ["pdf-structure", "pdf-images", "pdf-inspector"],
  },
  {
    slug: "pdf-color-space",
    name: "PDF Color Space Inspector",
    shortDescription:
      "Inspect color spaces used across pages and images (DeviceRGB, DeviceCMYK, DeviceGray, ICCBased).",
    longDescription:
      "Verify whether a PDF uses RGB, CMYK, Grayscale, Separation/Spot, or ICCBased color profiles before sending files to print or web distribution.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-color-space",
    keywords: ["pdf color space", "check cmyk rgb pdf", "icc profile pdf"],
    aliases: ["is pdf cmyk or rgb", "color mode checker", "spot color check"],
    icon: "Palette",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF file.",
      "Review detected color spaces from page resources, XObjects, and OutputIntents.",
    ],
    faqs: [
      {
        question: "Can this convert an RGB PDF to CMYK?",
        answer:
          "No, this tool inspects and reports color spaces accurately without altering color profiles.",
      },
    ],
    limitations: [
      "Inspects declared PDF resource color spaces, image XObjects, and OutputIntents; does not convert ICC profiles.",
    ],
    relatedSlugs: ["pdf-version", "pdf-fonts", "pdf-structure"],
  },
  {
    slug: "pdf-word-counter",
    name: "PDF Word Counter",
    shortDescription:
      "Count words, characters, lines, and estimated reading time per page and across the whole PDF.",
    longDescription:
      "Instantly calculate total words, characters (with and without spaces), lines, and reading time across an entire PDF and per individual page.",
    category: "pdf",
    subcategory: "metadata-analysis",
    route: "/tools/pdf-word-counter",
    keywords: ["pdf word counter", "count words in pdf", "character count pdf"],
    aliases: ["word count pdf", "how many words in pdf", "reading time pdf"],
    icon: "AlignLeft",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF document.",
      "View total words, character counts, estimated reading time, and per-page breakdown.",
      "Export the word count breakdown as CSV if needed.",
    ],
    faqs: [
      {
        question: "Why does a scanned PDF show 0 words?",
        answer:
          "Scanned PDFs contain images of text rather than selectable characters, so word counting requires an embedded text layer.",
      },
    ],
    limitations: ["Requires selectable text inside the PDF (no OCR)."],
    relatedSlugs: ["pdf-to-text", "pdf-page-counter", "pdf-to-html"],
  },

  // =========================================================================
  // E. PDF Editing and Security (11)
  // =========================================================================
  {
    slug: "pdf-watermark",
    name: "Add Watermark",
    shortDescription:
      "Stamp custom text or image watermarks across PDF pages with opacity, angle, and position controls.",
    longDescription:
      "Protect drafts or brand documents with diagonal, centered, or tiled text or image watermarks. Customize opacity, font size, color, rotation angle, and target pages.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-watermark",
    keywords: ["add watermark pdf", "stamp pdf", "confidential watermark"],
    aliases: ["watermark pdf", "text watermark", "logo watermark"],
    icon: "Stamp",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF file.",
      "Choose Text or Image watermark and customize text, font size, opacity, angle, and position.",
      "Click Apply Watermark and preview the result before downloading.",
    ],
    faqs: [
      {
        question: "Can I apply the watermark to only specific pages?",
        answer:
          "Yes, choose All Pages or enter a custom page range like 1-3, 5.",
      },
    ],
    limitations: ["Watermarks are stamped on top of page content with configurable transparency."],
    relatedSlugs: ["pdf-header-footer", "pdf-page-numbers", "pdf-bates"],
  },
  {
    slug: "pdf-page-numbers",
    name: "Add Page Numbers",
    shortDescription:
      "Insert customizable page numbers (e.g. Page 1 of 10) in headers or footers across your PDF.",
    longDescription:
      "Add clean, consistent page numbering to reports, theses, and legal packets. Pick corner/center placement, starting number, format template, font size, and margin offset.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-page-numbers",
    keywords: ["add page numbers pdf", "number pdf pages", "paginate pdf"],
    aliases: ["page numbers", "number pages", "insert page number"],
    icon: "ListOrdered",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Choose position (top/bottom, left/center/right), format, starting number, and optional skip-first-page.",
      "Click Add Page Numbers and download.",
    ],
    faqs: [
      {
        question: "Can I skip numbering on the cover page?",
        answer:
          "Yes, enable the Skip First Page option or specify a starting page.",
      },
    ],
    limitations: ["Uses standard PDF Helvetica/Times/Courier embedded base fonts."],
    relatedSlugs: ["pdf-header-footer", "pdf-bates", "pdf-margins"],
  },
  {
    slug: "pdf-header-footer",
    name: "Add Header and Footer",
    shortDescription:
      "Add custom left, center, and right headers and footers with dynamic page tokens.",
    longDescription:
      "Insert consistent document titles, dates, confidentiality notices, and page tokens (`{page}`, `{total}`) into the top and bottom margins of every page.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-header-footer",
    keywords: ["pdf header footer", "add header to pdf", "add footer to pdf"],
    aliases: ["running header", "document footer", "header and footer"],
    icon: "PanelTop",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Enter text for Left, Center, or Right Header and Footer slots (use {page} and {total} tokens).",
      "Adjust font size, color, and margin spacing, then apply and download.",
    ],
    faqs: [
      {
        question: "What dynamic tokens are supported?",
        answer:
          "Use `{page}` for the current page number and `{total}` for total page count.",
      },
    ],
    limitations: ["Make sure your pages have sufficient top/bottom margin or use Add Margins first."],
    relatedSlugs: ["pdf-page-numbers", "pdf-add-date", "pdf-margins"],
  },
  {
    slug: "pdf-add-date",
    name: "Add Date to PDF",
    shortDescription:
      "Stamp formatted dates or timestamps onto specific pages or exact click coordinates.",
    longDescription:
      "Quickly place today's date or a custom date in ISO, US, or long format onto contracts, forms, and approvals by clicking directly on the preview or using a corner preset.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-add-date",
    keywords: ["add date to pdf", "date stamp pdf", "put date on pdf"],
    aliases: ["date pdf", "stamp date", "insert date"],
    icon: "Calendar",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Pick a date and display format, then click on the preview page to position it.",
      "Click Apply Date and download.",
    ],
    faqs: [
      {
        question: "Can I add a date to a single signature page?",
        answer:
          "Yes, click the exact spot on the target page in the interactive preview or apply across a range.",
      },
    ],
    limitations: ["Placed date is static text rather than an auto-updating JavaScript field."],
    relatedSlugs: ["pdf-sign", "pdf-header-footer", "pdf-editor"],
  },
  {
    slug: "pdf-bates",
    name: "Bates Numbering",
    shortDescription:
      "Apply sequential legal Bates stamps with custom prefixes, zero-padding, and suffixes.",
    longDescription:
      "Stamp sequential identification numbers (such as `EXH-0001`, `CASE-0042`) across legal, medical, or audit PDF bundles with customizable prefix, suffix, zero-padding, and placement.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-bates",
    keywords: ["bates numbering pdf", "legal bates stamp", "sequential pdf stamp"],
    aliases: ["bates stamp", "legal numbering", "exhibit numbering"],
    icon: "Stamp",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Configure Prefix (e.g., DOC-), Starting Number, Digit Padding (e.g., 6), Suffix, and corner position.",
      "Click Apply Bates Numbers and download.",
    ],
    faqs: [
      {
        question: "Can I start numbering from a number other than 1?",
        answer:
          "Yes, set any starting integer so sequential bundles continue seamlessly across multiple files.",
      },
    ],
    limitations: ["Applies to one PDF at a time; merge documents first for continuous single-file stamping."],
    relatedSlugs: ["pdf-page-numbers", "pdf-header-footer", "pdf-merge"],
  },
  {
    slug: "pdf-flatten",
    name: "Flatten PDF Form",
    shortDescription:
      "Convert interactive AcroForm fields and editable widgets into static, non-editable PDF content.",
    longDescription:
      "Lock filled PDF forms so recipients cannot accidentally alter values or see mismatched field appearances. Flattens standard AcroForm fields cleanly into static page graphics.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-flatten",
    keywords: ["flatten pdf", "flatten pdf form", "lock form fields"],
    aliases: ["make form non editable", "freeze pdf form", "flatten annotations"],
    icon: "Layers",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your filled PDF form.",
      "Click Flatten PDF Form to bake form fields into static page graphics.",
      "Preview and download the flattened PDF.",
    ],
    faqs: [
      {
        question: "Why flatten a PDF form before sharing?",
        answer:
          "Flattening ensures form field answers display consistently in every PDF viewer and cannot be accidentally edited.",
      },
    ],
    limitations: ["Dynamic XFA forms cannot be flattened by standard AcroForm processors."],
    relatedSlugs: ["pdf-editor", "pdf-sign", "pdf-restrict"],
  },
  {
    slug: "pdf-redact",
    name: "Redact PDF",
    shortDescription:
      "Permanently remove sensitive text or visual regions from a PDF—not merely a cover box.",
    longDescription:
      "Draw redaction boxes over sensitive regions or search for sensitive strings to permanently remove underlying text, paths, and pixels using MuPDF WASM redaction.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-redact",
    keywords: ["redact pdf", "permanently remove text pdf", "sanitize pdf"],
    aliases: ["black out pdf", "remove sensitive info", "true redaction"],
    icon: "ShieldAlert",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF document.",
      "Draw redaction boxes directly on pages or enter exact terms to mark for redaction.",
      "Click Apply Permanent Redaction to scrub underlying content inside the marked areas.",
      "Verify by attempting to copy text from the redacted preview, then download.",
    ],
    faqs: [
      {
        question: "Does this actually delete the text underneath, or just draw a black rectangle?",
        answer:
          "It uses MuPDF WebAssembly's genuine redaction engine (`applyRedactions`) to permanently remove underlying text characters, vector objects, and pixels in the redacted region.",
      },
    ],
    limitations: [
      "Redaction is irreversible in the downloaded file (your original uploaded file stays untouched). Always verify the output before sharing.",
    ],
    relatedSlugs: ["pdf-remove-metadata", "pdf-protect", "pdf-annotate"],
  },
  {
    slug: "pdf-unlock",
    name: "Unlock PDF",
    shortDescription:
      "Remove password protection from an authorized PDF when you provide its valid password.",
    longDescription:
      "Decrypt and remove password locks from PDFs you are authorized to access. Enter the valid user or owner password to save an unlocked copy locally in your browser.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-unlock",
    keywords: ["unlock pdf", "remove pdf password", "decrypt pdf"],
    aliases: ["unprotect pdf", "remove password", "decrypt document"],
    icon: "Unlock",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your password-protected PDF.",
      "Enter the authorized password for the document.",
      "Click Unlock PDF to decrypt locally and download the unlocked copy.",
    ],
    faqs: [
      {
        question: "Can this unlock a PDF if I do not know the password?",
        answer:
          "No. For security and legal integrity, this tool strictly requires the authorized password and never attempts to crack or bypass unknown encryption.",
      },
      {
        question: "Is my password logged or sent anywhere?",
        answer:
          "Never. Decryption runs locally in your browser and passwords are never logged or transmitted.",
      },
    ],
    limitations: ["Requires the legitimate document password; does not bypass unknown passwords."],
    relatedSlugs: ["pdf-protect", "pdf-change-password", "pdf-restrict"],
  },
  {
    slug: "pdf-protect",
    name: "Protect PDF",
    shortDescription:
      "Encrypt your PDF with an AES-256 open password directly inside your browser.",
    longDescription:
      "Lock confidential PDFs with strong AES-256 encryption before emailing or archiving. Set an open password (and optional owner password) locally without uploading your file.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-protect",
    keywords: ["protect pdf", "encrypt pdf", "password protect pdf", "lock pdf"],
    aliases: ["protect with password", "add password to pdf", "encrypt document"],
    icon: "Lock",
    featured: true,
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload the PDF you want to protect.",
      "Enter and confirm a strong document open password (and optional owner password).",
      "Click Protect PDF to encrypt locally with AES-256 and download.",
    ],
    faqs: [
      {
        question: "What encryption standard is used?",
        answer:
          "Documents are encrypted using AES-256 (PDF 2.0 / Revision 6 standard) via `@cantoo/pdf-lib` directly in your browser.",
      },
      {
        question: "Can you recover my password if I forget it?",
        answer:
          "No. Because processing is 100% client-side and we never see or store passwords, lost passwords cannot be recovered.",
      },
    ],
    limitations: ["Always keep a secure backup of your password; forgotten passwords cannot be recovered."],
    relatedSlugs: ["pdf-unlock", "pdf-change-password", "pdf-restrict"],
  },
  {
    slug: "pdf-change-password",
    name: "Change PDF Password",
    shortDescription:
      "Verify the existing password on an encrypted PDF and re-encrypt it with a new password.",
    longDescription:
      "Update the password on an already-encrypted PDF in a single private workflow. Provide the current authorized password and set a new user/owner password.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-change-password",
    keywords: ["change pdf password", "update pdf password", "re-encrypt pdf"],
    aliases: ["reset pdf password", "new password pdf"],
    icon: "KeyRound",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload the encrypted PDF.",
      "Enter the current password to authorize access.",
      "Enter and confirm the new password.",
      "Click Change Password and download the re-encrypted PDF.",
    ],
    faqs: [
      {
        question: "Do I need the old password?",
        answer:
          "Yes, the current password is required to decrypt the PDF before re-encrypting with the new password.",
      },
    ],
    limitations: ["Requires the valid current password."],
    relatedSlugs: ["pdf-protect", "pdf-unlock", "pdf-restrict"],
  },
  {
    slug: "pdf-restrict",
    name: "Restrict PDF Permissions",
    shortDescription:
      "Set owner-password restrictions on printing, text copying, modifying, and annotations.",
    longDescription:
      "Apply PDF permission flags with an owner password to disallow printing, content copying, editing, form filling, or page assembly.",
    category: "pdf",
    subcategory: "editing-security",
    route: "/tools/pdf-restrict",
    keywords: ["restrict pdf permissions", "disable printing pdf", "prevent copying pdf"],
    aliases: ["pdf permissions", "lock editing", "disable copy"],
    icon: "ShieldCheck",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Set an owner password (and optional user open password).",
      "Toggle permissions for Printing, Copying, Modifying, and Annotating.",
      "Click Apply Restrictions and download.",
    ],
    faqs: [
      {
        question: "Are PDF permission flags enforced by every viewer?",
        answer:
          "Standard-compliant PDF readers (Adobe Acrobat, Chrome, Edge, Preview) enforce permission flags, though third-party tools or screenshots cannot be prevented once a user can view the screen.",
      },
    ],
    limitations: [
      "Permission flags depend on viewer compliance and cannot prevent screenshots or OS-level capture.",
    ],
    relatedSlugs: ["pdf-protect", "pdf-unlock", "pdf-flatten"],
  },

  // =========================================================================
  // F. PDF Page Layout and Printing (9)
  // =========================================================================
  {
    slug: "pdf-n-up",
    name: "N-up PDF",
    shortDescription:
      "Place 2, 4, 6, or 9 PDF pages onto a single sheet for compact handouts and printing.",
    longDescription:
      "Combine multiple pages side-by-side onto each sheet (2-up, 4-up, 6-up, or 9-up) with selectable paper size, orientation, spacing, and optional page borders.",
    category: "pdf",
    subcategory: "layout-printing",
    route: "/tools/pdf-n-up",
    keywords: ["n-up pdf", "multiple pages per sheet", "2 pages per sheet", "4-up"],
    aliases: ["pages per sheet", "handout layout", "2 up pdf"],
    icon: "LayoutTemplate",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Choose pages per sheet (2, 4, 6, or 9), output paper size (A4, Letter, etc.), and orientation.",
      "Click Generate N-up PDF and download.",
    ],
    faqs: [
      {
        question: "Does N-up scale pages proportionally?",
        answer:
          "Yes, each source page is scaled proportionally to fit cleanly inside its grid cell without distortion.",
      },
    ],
    limitations: ["Interactive form fields are flattened when embedded into multi-up sheets."],
    relatedSlugs: ["pdf-booklet", "pdf-resize", "pdf-margins"],
  },
  {
    slug: "pdf-booklet",
    name: "PDF Booklet Maker",
    shortDescription:
      "Arrange PDF pages in saddle-stitch booklet imposition order for double-sided printing.",
    longDescription:
      "Convert a standard multi-page PDF into a printable folded booklet (2-up saddle-stitch imposition), automatically padding blank pages to multiples of 4.",
    category: "pdf",
    subcategory: "layout-printing",
    route: "/tools/pdf-booklet",
    keywords: ["pdf booklet maker", "saddle stitch imposition", "print pdf as booklet"],
    aliases: ["booklet pdf", "folded booklet", "imposition"],
    icon: "BookOpen",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF document.",
      "Select target sheet size (e.g., A4 Landscape or Letter Landscape).",
      "Click Create Booklet PDF and print double-sided (flip on short edge).",
    ],
    faqs: [
      {
        question: "Why does the booklet pad pages to a multiple of 4?",
        answer:
          "Each folded sheet of paper holds 4 booklet pages (2 on the front, 2 on the back), so blank pages are added at the end if needed.",
      },
    ],
    limitations: ["Best printed double-sided flipping on the short edge."],
    relatedSlugs: ["pdf-n-up", "pdf-interleave", "pdf-resize"],
  },
  {
    slug: "pdf-crop",
    name: "Crop PDF",
    shortDescription:
      "Trim margins or crop PDF pages interactively by dragging a crop box or entering exact measurements.",
    longDescription:
      "Remove excessive white margins, scanner borders, or unwanted headers from all pages or selected pages using an interactive visual crop selector or millimeter/point insets.",
    category: "pdf",
    subcategory: "layout-printing",
    route: "/tools/pdf-crop",
    keywords: ["crop pdf", "trim pdf margins", "cut pdf borders"],
    aliases: ["trim pdf", "remove margins", "crop pages"],
    icon: "Crop",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Drag the visual crop frame or enter top, right, bottom, and left inset values.",
      "Choose All Pages or specific pages, then apply and download.",
    ],
    faqs: [
      {
        question: "Does cropping update both CropBox and MediaBox?",
        answer:
          "You can choose standard non-destructive CropBox updates or strict MediaBox + CropBox trimming for printers.",
      },
    ],
    limitations: ["Non-destructive CropBox cropping hides content outside the box rather than deleting hidden objects."],
    relatedSlugs: ["pdf-margins", "pdf-resize", "pdf-page-dimensions"],
  },
  {
    slug: "pdf-resize",
    name: "Resize PDF Pages",
    shortDescription:
      "Standardize PDF pages to A4, A3, A5, Letter, Legal, or custom dimensions.",
    longDescription:
      "Normalize mixed page sizes into uniform A4, A3, A5, Letter, Legal, or custom millimeter/inch pages with fit-to-page scaling and portrait/landscape control.",
    category: "pdf",
    subcategory: "layout-printing",
    route: "/tools/pdf-resize",
    keywords: ["resize pdf", "convert letter to a4", "change pdf page size"],
    aliases: ["scale pdf", "a4 pdf", "letter to a4"],
    icon: "Scaling",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Select a target preset (A4, A3, A5, Letter, Legal) or custom dimensions and orientation.",
      "Click Resize Pages and download the standardized PDF.",
    ],
    faqs: [
      {
        question: "Will my text or images stretch if the aspect ratio differs?",
        answer:
          "No. Content is scaled proportionally and centered on the target paper size.",
      },
    ],
    limitations: ["Interactive annotations may be flattened when scaling pages onto a new canvas."],
    relatedSlugs: ["pdf-page-dimensions", "pdf-margins", "pdf-crop"],
  },
  {
    slug: "pdf-margins",
    name: "Add Margins to PDF",
    shortDescription:
      "Expand white margins around PDF pages for binding, hole-punching, or note-taking.",
    longDescription:
      "Add uniform or custom Top, Right, Bottom, and Left whitespace margins around existing PDF pages without shrinking content unless requested.",
    category: "pdf",
    subcategory: "layout-printing",
    route: "/tools/pdf-margins",
    keywords: ["add margins pdf", "expand pdf borders", "binding margin pdf"],
    aliases: ["padding pdf", "gutter margin", "white space pdf"],
    icon: "SquareDashed",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Set Top, Right, Bottom, and Left margin sizes in points or millimeters.",
      "Click Add Margins and download the updated PDF.",
    ],
    faqs: [
      {
        question: "Can I add extra margin only on the left for binding?",
        answer:
          "Yes, set independent values for each side (e.g., 20mm Left, 0mm others).",
      },
    ],
    limitations: ["Increases overall page dimensions by the added margin amount."],
    relatedSlugs: ["pdf-crop", "pdf-resize", "pdf-header-footer"],
  },
  {
    slug: "pdf-interleave",
    name: "Merge Front and Back Scans",
    shortDescription:
      "Alternate (interleave) pages from two PDFs—ideal for single-sided scanner stacks.",
    longDescription:
      "Scanned all front pages into one PDF and all back pages into another? Interleave them cleanly into `F1, B1, F2, B2...`, with an option to reverse the back-pages PDF automatically.",
    category: "pdf",
    subcategory: "layout-printing",
    route: "/tools/pdf-interleave",
    keywords: ["merge front and back scans", "interleave pdf", "duplex scan merge"],
    aliases: ["alternate pages pdf", "collate scans", "front back pdf"],
    icon: "ArrowLeftRight",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    multipleFiles: true,
    howToSteps: [
      "Upload the Front Pages PDF and the Back Pages PDF.",
      "Toggle 'Reverse Back Pages' if the back stack was scanned in reverse order.",
      "Click Interleave PDFs and download the collated document.",
    ],
    faqs: [
      {
        question: "What if the two PDFs have slightly different page counts?",
        answer:
          "Remaining pages from the longer file are appended cleanly at the end.",
      },
    ],
    limitations: ["Expects exactly two input PDFs (Front and Back)."],
    relatedSlugs: ["pdf-merge", "pdf-reverse", "pdf-extract-odd-even"],
  },
  {
    slug: "pdf-extract-odd-even",
    name: "Extract Odd or Even Pages",
    shortDescription:
      "Extract only odd-numbered or only even-numbered pages into a separate PDF.",
    longDescription:
      "Quickly separate odd pages (1, 3, 5...) or even pages (2, 4, 6...) for manual duplex printing or scan cleanup.",
    category: "pdf",
    subcategory: "layout-printing",
    route: "/tools/pdf-extract-odd-even",
    keywords: ["extract odd pages", "extract even pages", "odd even pdf"],
    aliases: ["odd pages", "even pages", "duplex print helper"],
    icon: "SplitSquareHorizontal",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Select Odd Pages or Even Pages (or export both as separate files).",
      "Click Extract and download.",
    ],
    faqs: [
      {
        question: "What happens if I choose Even Pages on a 1-page PDF?",
        answer:
          "A single-page PDF has no even pages, so the tool displays a clear message explaining that at least 2 pages are required.",
      },
    ],
    limitations: ["Extracting even pages requires at least 2 pages."],
    relatedSlugs: ["pdf-extract", "pdf-split", "pdf-interleave"],
  },
  {
    slug: "pdf-delete-blank",
    name: "Remove Pages by Range",
    shortDescription:
      "Delete pages by exact range OR automatically detect and remove near-blank scanned pages.",
    longDescription:
      "Remove unwanted pages cleanly by range notation (e.g. `2, 5-7`) or run local canvas pixel analysis to auto-detect and remove blank/near-blank pages from scanned PDFs.",
    category: "pdf",
    subcategory: "layout-printing",
    route: "/tools/pdf-delete-blank",
    keywords: ["remove pages by range", "delete blank pages pdf", "auto remove blank pages"],
    aliases: ["remove blank pages", "delete range", "clean scanned pdf"],
    icon: "FileX2",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    howToSteps: [
      "Upload your PDF.",
      "Choose Manual Page Range removal or Auto-Detect Blank Pages with adjustable sensitivity.",
      "Review flagged pages in the preview before removing and downloading.",
    ],
    faqs: [
      {
        question: "How does automatic blank-page detection work?",
        answer:
          "It renders low-resolution thumbnails locally on canvas and checks whether non-white pixel coverage falls below your chosen threshold, letting you review before deletion.",
      },
    ],
    limitations: [
      "Very faint smudges or punch-hole shadows on scans may require adjusting the blankness threshold.",
    ],
    relatedSlugs: ["pdf-delete-pages", "pdf-extract", "pdf-organizer"],
  },
  {
    slug: "pdf-compare",
    name: "PDF Compare",
    shortDescription:
      "Compare two PDFs side-by-side visually and highlight text differences page by page.",
    longDescription:
      "Inspect differences between two versions of a contract, manuscript, or design proof. View pages side-by-side, overlay visual pixel diffs, and inspect line-by-line text changes.",
    category: "pdf",
    subcategory: "layout-printing",
    route: "/tools/pdf-compare",
    keywords: ["compare pdf", "pdf diff", "side by side pdf compare"],
    aliases: ["diff pdf", "check changes pdf", "compare two pdfs"],
    icon: "GitCompare",
    implemented: true,
    status: "implemented",
    processingLocation: "client",
    multipleFiles: true,
    howToSteps: [
      "Upload the Original PDF (Document A) and Revised PDF (Document B).",
      "Navigate pages to view synchronized side-by-side renders and visual difference highlights.",
      "Switch to Text Diff tab to inspect added and removed lines.",
    ],
    faqs: [
      {
        question: "Can I compare PDFs with different page counts?",
        answer:
          "Yes, extra pages in either document are clearly flagged so you can inspect additions or removals.",
      },
    ],
    limitations: ["Visual overlay diff works best when pages share similar dimensions."],
    relatedSlugs: ["pdf-viewer", "pdf-to-text", "pdf-inspector"],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return PDF_TOOLS.find((t) => t.slug === slug);
}

export function getImplementedTools(): ToolDefinition[] {
  return PDF_TOOLS.filter((t) => t.implemented);
}

export function getFeaturedTools(): ToolDefinition[] {
  return PDF_TOOLS.filter((t) => t.featured && t.implemented);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  return tool.relatedSlugs
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is ToolDefinition => Boolean(t && t.implemented));
}

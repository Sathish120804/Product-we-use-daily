import type { CategoryDefinition, SubcategoryDefinition } from "@/types/tool";

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: "pdf",
    name: "PDF Tools",
    description:
      "55 fast, privacy-first tools to edit, merge, split, compress, convert, inspect, redact, protect, and format PDF documents directly in your browser.",
    routePrefix: "/tools",
    icon: "FileText",
    active: true,
  },
  {
    id: "image",
    name: "Image Tools",
    description: "Resize, compress, crop, convert, and optimize images locally.",
    routePrefix: "/image",
    icon: "Image",
    active: false,
    comingSoon: true,
  },
  {
    id: "writing",
    name: "Writing Tools",
    description: "Word counters, case converters, text cleanups, and readability checks.",
    routePrefix: "/writing",
    icon: "PenLine",
    active: false,
    comingSoon: true,
  },
  {
    id: "developer",
    name: "Developer Tools",
    description: "JSON formatters, encoders, regex testers, diff viewers, and hash generators.",
    routePrefix: "/developer",
    icon: "Code2",
    active: false,
    comingSoon: true,
  },
  {
    id: "qr",
    name: "QR & Link Tools",
    description: "Custom QR code generators, UTM builders, and link utilities.",
    routePrefix: "/qr",
    icon: "QrCode",
    active: false,
    comingSoon: true,
  },
  {
    id: "calculators",
    name: "Calculator Tools",
    description: "Everyday financial, percentage, date, and unit calculators.",
    routePrefix: "/calculators",
    icon: "Calculator",
    active: false,
    comingSoon: true,
  },
  {
    id: "student",
    name: "Student Tools",
    description: "GPA calculators, citation helpers, study timers, and assignment formatters.",
    routePrefix: "/student",
    icon: "GraduationCap",
    active: false,
    comingSoon: true,
  },
  {
    id: "career",
    name: "Career Tools",
    description: "Resume checkers, cover letter helpers, and salary calculators.",
    routePrefix: "/career",
    icon: "Briefcase",
    active: false,
    comingSoon: true,
  },
  {
    id: "business",
    name: "Business Tools",
    description: "Invoice generators, margin calculators, and proposal templates.",
    routePrefix: "/business",
    icon: "Building2",
    active: false,
    comingSoon: true,
  },
  {
    id: "social-media",
    name: "Social Media Tools",
    description: "Aspect ratio helpers, bio formatters, and thumbnail resizers.",
    routePrefix: "/social-media",
    icon: "Share2",
    active: false,
    comingSoon: true,
  },
  {
    id: "productivity",
    name: "Productivity Tools",
    description: "Pomodoro timers, checklists, and quick scratchpads.",
    routePrefix: "/productivity",
    icon: "CheckSquare",
    active: false,
    comingSoon: true,
  },
  {
    id: "editing",
    name: "Editing Tools",
    description: "Document formatting, cleanup, and quick media trimming utilities.",
    routePrefix: "/editing",
    icon: "Sliders",
    active: false,
    comingSoon: true,
  },
  {
    id: "ai-tools",
    name: "AI Utilities",
    description: "Smart summarization, structured extraction, and drafting helpers.",
    routePrefix: "/ai-tools",
    icon: "Sparkles",
    active: false,
    comingSoon: true,
  },
];

export const PDF_SUBCATEGORIES: SubcategoryDefinition[] = [
  {
    id: "editor-workspace",
    name: "PDF Editor & Workspace",
    description: "Interactive editing, all-in-one studio workspace, and fast reading.",
  },
  {
    id: "compression-organization",
    name: "Compression & Organization",
    description: "Compress, merge, split, extract, reorder, rotate, and organize pages.",
  },
  {
    id: "annotation-conversion",
    name: "Annotation & Conversion",
    description: "Annotate, sign visually, present, and convert PDFs to images, text, or HTML.",
  },
  {
    id: "metadata-analysis",
    name: "Metadata & Analysis",
    description: "Inspect properties, scrub metadata, analyze size, structure, fonts, and words.",
  },
  {
    id: "editing-security",
    name: "Editing & Security",
    description: "Watermarks, numbering, flattening, true redaction, and password encryption.",
  },
  {
    id: "layout-printing",
    name: "Page Layout & Printing",
    description: "N-up imposition, booklets, cropping, resizing, margins, interleaving, and comparison.",
  },
];

export function getCategoryById(id: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

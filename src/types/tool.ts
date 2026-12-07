export type CategoryId =
  | "pdf"
  | "image"
  | "social-media"
  | "writing"
  | "career"
  | "calculators"
  | "student"
  | "business"
  | "qr"
  | "productivity"
  | "developer"
  | "editing"
  | "ai-tools";

export type PdfSubcategory =
  | "editor-workspace"
  | "compression-organization"
  | "annotation-conversion"
  | "metadata-analysis"
  | "editing-security"
  | "layout-printing";

export type ToolStatus =
  | "not-started"
  | "in-progress"
  | "implemented"
  | "tested"
  | "production-ready"
  | "blocked";

export type ProcessingState =
  | "idle"
  | "selected"
  | "validating"
  | "processing"
  | "completed"
  | "error";

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  category: CategoryId;
  subcategory: PdfSubcategory;
  route: string;
  keywords: string[];
  aliases: string[];
  icon: string;
  featured?: boolean;
  implemented: boolean;
  status: ToolStatus;
  processingLocation: "client" | "server";
  multipleFiles?: boolean;
  howToSteps: string[];
  faqs: ToolFaq[];
  limitations: string[];
  relatedSlugs: string[];
}

export interface CategoryDefinition {
  id: CategoryId;
  name: string;
  description: string;
  routePrefix: string;
  icon: string;
  active: boolean;
  comingSoon?: boolean;
}

export interface SubcategoryDefinition {
  id: PdfSubcategory;
  name: string;
  description: string;
}

export interface ProcessedOutput {
  blob: Blob;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  pageCount?: number;
  summary?: string;
  previewUrl?: string;
  additionalFiles?: Array<{
    blob: Blob;
    filename: string;
    mimeType: string;
    sizeBytes: number;
    previewUrl?: string;
  }>;
  textContent?: string;
  reportData?: Record<string, unknown>;
}

"use client";

import React from "react";
import dynamic from "next/dynamic";

function ToolLoadingFallback() {
  return (
    <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
      Loading tool workspace...
    </div>
  );
}

const MergePdfTool = dynamic(
  () => import("./merge/MergePdfTool").then((m) => m.MergePdfTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const InterleavePdfTool = dynamic(
  () => import("./merge/InterleavePdfTool").then((m) => m.InterleavePdfTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const CompressPdfTool = dynamic(
  () => import("./compression/CompressPdfTool").then((m) => m.CompressPdfTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const SplitPdfTool = dynamic(
  () => import("./split/SplitPdfTool").then((m) => m.SplitPdfTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const ExtractOddEvenTool = dynamic(
  () => import("./split/ExtractOddEvenTool").then((m) => m.ExtractOddEvenTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const PageGridTool = dynamic(
  () => import("./pages/PageGridTool").then((m) => m.PageGridTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const PdfToRasterTool = dynamic(
  () => import("./conversion/PdfToRasterTool").then((m) => m.PdfToRasterTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const PdfToTextTool = dynamic(
  () => import("./conversion/PdfToTextTool").then((m) => m.PdfToTextTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const PdfToHtmlTool = dynamic(
  () => import("./conversion/PdfToHtmlTool").then((m) => m.PdfToHtmlTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const ExtractPdfImagesTool = dynamic(
  () => import("./conversion/ExtractPdfImagesTool").then((m) => m.ExtractPdfImagesTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const PdfViewerTool = dynamic(
  () => import("./viewer/PdfViewerTool").then((m) => m.PdfViewerTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const PdfInspectorTools = dynamic(
  () => import("./metadata/PdfInspectorTools").then((m) => m.PdfInspectorTools),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const RemoveMetadataTool = dynamic(
  () => import("./metadata/RemoveMetadataTool").then((m) => m.RemoveMetadataTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const PageCounterTool = dynamic(
  () => import("./metadata/PageCounterTool").then((m) => m.PageCounterTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const AttachmentExtractorTool = dynamic(
  () => import("./metadata/AttachmentExtractorTool").then((m) => m.AttachmentExtractorTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const InteractivePdfWorkspace = dynamic(
  () => import("./editor/InteractivePdfWorkspace").then((m) => m.InteractivePdfWorkspace),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const StampTools = dynamic(
  () => import("./annotations/StampTools").then((m) => m.StampTools),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const SecurityTools = dynamic(
  () => import("./security/SecurityTools").then((m) => m.SecurityTools),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const RedactPdfTool = dynamic(
  () => import("./security/RedactPdfTool").then((m) => m.RedactPdfTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const PrintLayoutTools = dynamic(
  () => import("./printing/PrintLayoutTools").then((m) => m.PrintLayoutTools),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);
const PdfCompareTool = dynamic(
  () => import("./comparison/PdfCompareTool").then((m) => m.PdfCompareTool),
  { ssr: false, loading: () => <ToolLoadingFallback /> }
);

const TOOL_COMPONENT_FACTORIES: Record<string, () => React.ReactNode> = {
  "pdf-editor": () => <InteractivePdfWorkspace mode="editor" />,
  "pdf-studio": () => <InteractivePdfWorkspace mode="studio" />,
  "pdf-viewer": () => <PdfViewerTool presentationMode={false} />,
  "pdf-compress": () => <CompressPdfTool />,
  "pdf-merge": () => <MergePdfTool />,
  "pdf-split": () => <SplitPdfTool />,
  "pdf-extract": () => <PageGridTool mode="extract" />,
  "pdf-delete-pages": () => <PageGridTool mode="delete" />,
  "pdf-reorder": () => <PageGridTool mode="reorder" />,
  "pdf-rotate": () => <PageGridTool mode="rotate" />,
  "pdf-duplicate": () => <PageGridTool mode="duplicate" />,
  "pdf-reverse": () => <PageGridTool mode="reverse" />,
  "pdf-organizer": () => <PageGridTool mode="organizer" />,
  "pdf-annotate": () => <InteractivePdfWorkspace mode="annotate" />,
  "pdf-sign": () => <InteractivePdfWorkspace mode="sign" />,
  "pdf-to-images": () => <PdfToRasterTool mode="all" />,
  "pdf-to-text": () => <PdfToTextTool />,
  "pdf-to-jpg": () => <PdfToRasterTool mode="jpg" />,
  "pdf-to-png": () => <PdfToRasterTool mode="png" />,
  "pdf-to-webp": () => <PdfToRasterTool mode="webp" />,
  "pdf-to-html": () => <PdfToHtmlTool />,
  "pdf-presentation": () => <PdfViewerTool presentationMode={true} />,
  "pdf-screenshot": () => <PdfToRasterTool mode="screenshot" />,
  "pdf-images": () => <ExtractPdfImagesTool />,
  "pdf-inspector": () => <PdfInspectorTools mode="inspector" />,
  "pdf-remove-metadata": () => <RemoveMetadataTool />,
  "pdf-size-analyzer": () => <PdfInspectorTools mode="size-analyzer" />,
  "pdf-structure": () => <PdfInspectorTools mode="structure" />,
  "pdf-page-counter": () => <PageCounterTool />,
  "pdf-page-dimensions": () => <PdfInspectorTools mode="page-dimensions" />,
  "pdf-version": () => <PdfInspectorTools mode="version" />,
  "pdf-fonts": () => <PdfInspectorTools mode="fonts" />,
  "pdf-attachments": () => <AttachmentExtractorTool />,
  "pdf-color-space": () => <PdfInspectorTools mode="color-space" />,
  "pdf-word-counter": () => <PdfInspectorTools mode="word-counter" />,
  "pdf-watermark": () => <StampTools mode="watermark" />,
  "pdf-page-numbers": () => <StampTools mode="page-numbers" />,
  "pdf-header-footer": () => <StampTools mode="header-footer" />,
  "pdf-add-date": () => <StampTools mode="add-date" />,
  "pdf-bates": () => <StampTools mode="bates" />,
  "pdf-flatten": () => <SecurityTools mode="flatten" />,
  "pdf-redact": () => <RedactPdfTool />,
  "pdf-unlock": () => <SecurityTools mode="unlock" />,
  "pdf-protect": () => <SecurityTools mode="protect" />,
  "pdf-change-password": () => <SecurityTools mode="change-password" />,
  "pdf-restrict": () => <SecurityTools mode="restrict" />,
  "pdf-n-up": () => <PrintLayoutTools mode="n-up" />,
  "pdf-booklet": () => <PrintLayoutTools mode="booklet" />,
  "pdf-crop": () => <PrintLayoutTools mode="crop" />,
  "pdf-resize": () => <PrintLayoutTools mode="resize" />,
  "pdf-margins": () => <PrintLayoutTools mode="margins" />,
  "pdf-interleave": () => <InterleavePdfTool />,
  "pdf-extract-odd-even": () => <ExtractOddEvenTool />,
  "pdf-delete-blank": () => <PageGridTool mode="delete-blank" />,
  "pdf-compare": () => <PdfCompareTool />,
};

export function ToolRenderer({ slug }: { slug: string }) {
  const renderFn = TOOL_COMPONENT_FACTORIES[slug];
  if (!renderFn) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        This tool is not currently available.
      </div>
    );
  }
  return <>{renderFn()}</>;
}

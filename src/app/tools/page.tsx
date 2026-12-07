import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ToolGrid } from "@/components/tools/ToolGrid";
import { getImplementedTools, PDF_TOOLS } from "@/data/tools";
import { SITE_NAME, SITE_URL } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  title: `All PDF Tools (55 Free Local Tools) | ${SITE_NAME}`,
  description:
    "Browse all 55 free, privacy-first PDF tools on Product We Use Daily. Merge, split, compress, edit, sign, redact, protect, and inspect PDFs directly in your browser.",
  alternates: {
    canonical: `${SITE_URL}/tools`,
  },
};

export default function AllToolsPage() {
  const count = getImplementedTools().length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-indigo-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-slate-900 dark:text-white">All PDF Tools</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          All PDF Tools ({count})
        </h1>
        <p className="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Simple tools. Instant results. No sign-up. Every PDF tool runs locally in your browser
          for complete document privacy.
        </p>
      </div>

      <ToolGrid tools={PDF_TOOLS} />
    </div>
  );
}

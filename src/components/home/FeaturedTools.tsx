import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PDF_TOOLS } from "@/data/tools";
import { ToolCard } from "@/components/tools/ToolCard";

export function FeaturedTools() {
  const featured = PDF_TOOLS.filter((t) => t.featured && t.implemented);
  if (featured.length === 0) return null;

  return (
    <section
      aria-labelledby="popular-tools-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2
            id="popular-tools-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Popular PDF Tools
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Most-used everyday PDF utilities — instant, local, and completely free.
          </p>
        </div>
        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
        >
          <span>View all PDF tools</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </section>
  );
}

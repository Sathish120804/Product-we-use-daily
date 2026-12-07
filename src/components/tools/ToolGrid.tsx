"use client";

import React, { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { PDF_SUBCATEGORIES } from "@/data/categories";
import { searchTools } from "@/lib/search/tool-search";
import type { PdfSubcategory, ToolDefinition } from "@/types/tool";
import { ToolCard } from "./ToolCard";
import { cn } from "@/lib/utils/cn";

export function ToolGrid({ tools }: { tools: ToolDefinition[] }) {
  const [query, setQuery] = useState("");
  const [activeSubcategory, setActiveSubcategory] = useState<PdfSubcategory | "all">("all");

  const implementedTools = useMemo(() => tools.filter((t) => t.implemented), [tools]);

  const filteredTools = useMemo(() => {
    const bySearch = searchTools(implementedTools, query);
    if (activeSubcategory === "all") return bySearch;
    return bySearch.filter((t) => t.subcategory === activeSubcategory);
  }, [implementedTools, query, activeSubcategory]);

  return (
    <div id="pdf-tools" className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools by name or keyword..."
            aria-label="Filter PDF tools"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus-ring dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400">
          Showing <span className="font-semibold text-slate-900 dark:text-white">{filteredTools.length}</span>{" "}
          of {implementedTools.length} available PDF tools
        </p>
      </div>

      {/* Category / Subcategory Pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by PDF subcategory">
        <button
          type="button"
          role="tab"
          aria-selected={activeSubcategory === "all"}
          onClick={() => setActiveSubcategory("all")}
          className={cn(
            "rounded-xl px-3.5 py-2 text-xs font-medium transition-colors focus-ring cursor-pointer",
            activeSubcategory === "all"
              ? "bg-indigo-600 text-white dark:bg-indigo-500"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          )}
        >
          All ({implementedTools.length})
        </button>

        {PDF_SUBCATEGORIES.map((sub) => {
          const count = implementedTools.filter((t) => t.subcategory === sub.id).length;
          if (count === 0) return null;
          return (
            <button
              key={sub.id}
              type="button"
              role="tab"
              aria-selected={activeSubcategory === sub.id}
              onClick={() => setActiveSubcategory(sub.id)}
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs font-medium transition-colors focus-ring cursor-pointer",
                activeSubcategory === sub.id
                  ? "bg-indigo-600 text-white dark:bg-indigo-500"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              )}
            >
              {sub.name} ({count})
            </button>
          );
        })}
      </div>

      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No matching tools found
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing your search filter or switching to &ldquo;All&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveSubcategory("all");
            }}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { getImplementedTools } from "@/data/tools";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { Badge } from "@/components/ui/Card";

export function CategoryGrid() {
  const implementedCount = getImplementedTools().length;

  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-6">
        <h2
          id="categories-heading"
          className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Toolkit Categories
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          PDF Tools is our flagship launch category. Additional everyday utility suites are on the
          roadmap.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {CATEGORIES.map((category) => {
          if (category.active) {
            return (
              <Link
                key={category.id}
                href="/tools"
                className="group flex flex-col justify-between rounded-2xl border-2 border-indigo-500/70 bg-gradient-to-br from-indigo-50/80 to-white p-5 shadow-xs transition-all hover:shadow-md dark:border-indigo-500/60 dark:from-indigo-950/50 dark:to-slate-900 focus-ring sm:col-span-2 lg:col-span-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                      <ToolIcon name={category.icon} className="h-5 w-5" />
                    </div>
                    <Badge variant="green">{implementedCount} Tools Active</Badge>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {category.description}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>Explore PDF Tools</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          }

          return (
            <div
              key={category.id}
              aria-disabled="true"
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 opacity-85 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    <ToolIcon name={category.icon} className="h-5 w-5" />
                  </div>
                  <Badge variant="neutral">Coming Soon</Badge>
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-800 dark:text-slate-200">
                  {category.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {category.description}
                </p>
              </div>
              <div className="mt-4 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                Planned future category
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

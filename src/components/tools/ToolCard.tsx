import React from "react";
import Link from "next/link";
import { ArrowRight, Shield } from "lucide-react";
import type { ToolDefinition } from "@/types/tool";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { Badge } from "@/components/ui/Card";

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  return (
    <Link
      href={tool.route}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 focus-ring"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors dark:bg-indigo-950/80 dark:text-indigo-400 dark:group-hover:bg-indigo-500 dark:group-hover:text-white">
            <ToolIcon name={tool.icon} className="h-5 w-5" />
          </div>
          {tool.featured && <Badge variant="indigo">Popular</Badge>}
        </div>

        <h3 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
          {tool.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
          {tool.shortDescription}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs">
        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <Shield className="h-3 w-3 text-emerald-500" aria-hidden="true" />
          <span>Local in browser</span>
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400">
          <span>Open</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}

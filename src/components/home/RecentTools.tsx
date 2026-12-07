"use client";

import React, { useSyncExternalStore } from "react";
import { Clock } from "lucide-react";
import { getToolBySlug } from "@/data/tools";
import { getRecentToolSlugs } from "@/lib/utils/recent-tools";
import type { ToolDefinition } from "@/types/tool";
import { ToolCard } from "@/components/tools/ToolCard";

const EMPTY_LIST: string[] = [];
let cachedRaw = "";
let cachedSlugs: string[] = EMPTY_LIST;

function subscribeRecent(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getRecentSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem("pwud_recent_tools_v1") || "";
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedSlugs = getRecentToolSlugs();
    }
    return cachedSlugs;
  } catch {
    return EMPTY_LIST;
  }
}

function getServerSnapshot(): string[] {
  return EMPTY_LIST;
}

export function RecentTools() {
  const slugs = useSyncExternalStore(subscribeRecent, getRecentSnapshot, getServerSnapshot);
  const recentTools = slugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is ToolDefinition => Boolean(t && t.implemented));

  if (recentTools.length === 0) return null;

  return (
    <section aria-labelledby="recent-tools-heading" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 mb-5">
        <Clock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
        <h2
          id="recent-tools-heading"
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Recently Used Tools
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {recentTools.slice(0, 6).map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </section>
  );
}

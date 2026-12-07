import React from "react";
import type { ToolDefinition } from "@/types/tool";
import { getRelatedTools } from "@/data/tools";
import { ToolCard } from "./ToolCard";

export function RelatedTools({ tool }: { tool: ToolDefinition }) {
  const related = getRelatedTools(tool);
  if (related.length === 0) return null;

  return (
    <section aria-labelledby="related-tools-heading" className="mt-12">
      <h2
        id="related-tools-heading"
        className="text-xl font-bold tracking-tight text-slate-900 dark:text-white"
      >
        Related PDF Tools
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((item) => (
          <ToolCard key={item.slug} tool={item} />
        ))}
      </div>
    </section>
  );
}

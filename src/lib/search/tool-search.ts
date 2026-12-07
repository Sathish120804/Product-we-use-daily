import type { ToolDefinition } from "@/types/tool";

export function searchTools(
  tools: ToolDefinition[],
  query: string,
  options?: { includeUnimplemented?: boolean }
): ToolDefinition[] {
  const pool = options?.includeUnimplemented ? tools : tools.filter((t) => t.implemented);
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return pool;

  const tokens = trimmed.split(/\s+/).filter(Boolean);

  const scored = pool
    .map((tool) => {
      const name = tool.name.toLowerCase();
      const desc = `${tool.shortDescription} ${tool.longDescription}`.toLowerCase();
      const keywords = tool.keywords.join(" ").toLowerCase();
      const aliases = tool.aliases.join(" ").toLowerCase();
      const slug = tool.slug.toLowerCase();
      const haystack = `${name} ${aliases} ${keywords} ${desc} ${slug}`;

      let score = 0;

      // Every token must match somewhere in the haystack
      const allTokensMatch = tokens.every((tok) => haystack.includes(tok));
      if (!allTokensMatch) return { tool, score: -1 };

      if (name === trimmed) score += 100;
      else if (tool.aliases.some((a) => a.toLowerCase() === trimmed)) score += 75;
      else if (name.startsWith(trimmed)) score += 60;
      else if (name.includes(trimmed)) score += 40;

      if (aliases.includes(trimmed)) score += 35;

      if (keywords.includes(trimmed)) score += 30;
      if (desc.includes(trimmed)) score += 15;

      for (const tok of tokens) {
        if (name.includes(tok)) score += 12;
        if (aliases.includes(tok)) score += 10;
        if (keywords.includes(tok)) score += 8;
        if (desc.includes(tok)) score += 4;
      }

      if (tool.featured) score += 3;

      return { tool, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name));

  return scored.map((entry) => entry.tool);
}

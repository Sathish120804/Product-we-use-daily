const STORAGE_KEY = "pwud_recent_tools_v1";
const MAX_RECENT = 6;

export function getRecentToolSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string").slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

export function recordRecentToolSlug(slug: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const existing = getRecentToolSlugs().filter((item) => item !== slug);
    const updated = [slug, ...existing].slice(0, MAX_RECENT);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

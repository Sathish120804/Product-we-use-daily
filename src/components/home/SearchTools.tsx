"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { PDF_TOOLS } from "@/data/tools";
import { searchTools } from "@/lib/search/tool-search";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { cn } from "@/lib/utils/cn";

interface SearchToolsProps {
  placeholder?: string;
  autoFocus?: boolean;
  onSelect?: () => void;
  className?: string;
  compact?: boolean;
}

export function SearchTools({
  placeholder = "Search for a tool...",
  autoFocus = false,
  onSelect,
  className,
  compact = false,
}: SearchToolsProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = searchTools(PDF_TOOLS, query).slice(0, 8);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navigateToTool = (route: string) => {
    setOpen(false);
    onSelect?.();
    router.push(route);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[activeIndex] || results[0];
      if (target) navigateToTool(target.route);
    }
  };

  const showDropdown = open && query.trim().length > 0;

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div className="relative flex items-center">
        <Search
          className={cn(
            "pointer-events-none absolute left-4 text-slate-400",
            compact ? "h-4 w-4" : "h-5 w-5"
          )}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls="tool-search-listbox"
          aria-autocomplete="list"
          aria-label="Search PDF tools"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            "w-full rounded-2xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 shadow-sm transition-all focus-ring dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500",
            compact ? "h-11 pl-10 pr-10 text-sm" : "h-14 pl-12 pr-12 text-base"
          )}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          id="tool-search-listbox"
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          {results.length > 0 ? (
            <ul className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {results.map((tool, idx) => (
                <li key={tool.slug} role="option" aria-selected={idx === activeIndex}>
                  <Link
                    href={tool.route}
                    onClick={() => {
                      setOpen(false);
                      onSelect?.();
                    }}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 text-left transition-colors",
                      idx === activeIndex
                        ? "bg-indigo-50/90 dark:bg-indigo-950/60"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/70"
                    )}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                      <ToolIcon name={tool.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm text-slate-900 dark:text-slate-100 truncate">
                        {tool.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {tool.shortDescription}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching PDF tools found for <span className="font-medium">&ldquo;{query}&rdquo;</span>.
              Try terms like &ldquo;merge&rdquo;, &ldquo;compress&rdquo;, &ldquo;jpg&rdquo;, or &ldquo;password&rdquo;.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

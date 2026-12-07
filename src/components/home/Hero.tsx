import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Sparkles, Zap } from "lucide-react";
import { SearchTools } from "./SearchTools";

export function Hero({ toolCount }: { toolCount: number }) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50/60 dark:border-slate-800/80 dark:from-indigo-950/30 dark:via-slate-950 dark:to-slate-950">
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-xs dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{toolCount} Free Privacy-First PDF Tools Live</span>
        </div>

        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
          Get Your Work Done in Seconds.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
          Free online tools for your everyday tasks. Convert, edit, organize and manage your PDFs
          instantly. No sign-up. No unnecessary complications.
        </p>

        {/* Prominent search input */}
        <div className="mx-auto mt-8 max-w-2xl">
          <SearchTools placeholder="Search for a tool..." />
        </div>

        {/* CTAs */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/tools"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors dark:bg-indigo-500 dark:hover:bg-indigo-400 focus-ring"
          >
            <span>Explore PDF Tools</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/tools#all-tools"
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-800 shadow-xs hover:bg-slate-50 transition-colors dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 focus-ring"
          >
            <span>Browse All Tools</span>
          </Link>
        </div>

        {/* Trust indicators */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-slate-600 dark:text-slate-400 sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            No signup required
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            Privacy-first processing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-amber-500" aria-hidden="true" />
            Fast results
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            Free to use
          </span>
        </div>
      </div>
    </section>
  );
}

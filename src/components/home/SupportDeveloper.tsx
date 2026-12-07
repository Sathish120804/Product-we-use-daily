import React from "react";
import { Coffee, Sparkles } from "lucide-react";
import { BUY_ME_A_COFFEE_URL } from "@/components/layout/Header";

export function SupportDeveloper({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 dark:border-amber-900/60 dark:bg-amber-950/25">
        <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          <span className="font-semibold text-slate-900 dark:text-white">
            Saved you some time?
          </span>{" "}
          This platform is free with no sign-up. Support independent development with a coffee.
        </div>
        <a
          href={BUY_ME_A_COFFEE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-xs hover:bg-amber-300 transition-colors focus-ring"
        >
          <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Buy Me a Coffee</span>
        </a>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="support-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50 via-white to-amber-50/60 p-8 shadow-xs dark:border-indigo-900/60 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
            <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Independent Project</span>
          </div>
          <h2
            id="support-heading"
            className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Enjoying Product We Use Daily?
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            I built these free tools to make everyday digital tasks easier. If they save you time
            or help with your work, consider buying me a coffee. Your support helps me maintain the
            platform, improve existing tools and build new ones.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm hover:bg-amber-300 transition-colors focus-ring"
            >
              <Coffee className="h-4 w-4" aria-hidden="true" />
              <span>Buy Me a Coffee</span>
            </a>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Built independently by Sathish A &middot; Always free, never paywalled
            </span>
          </div>
        </div>

        {/* Transparent future sponsorship slot (no fabricated sponsors) */}
        <div className="flex flex-col justify-between rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-7 dark:border-slate-700 dark:bg-slate-900/60">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
              <span>Sponsorship Area</span>
            </div>
            <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
              Open for Future Partners
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              No third-party ad trackers are loaded on this platform. Ethical, privacy-respecting
              sponsorship inquiries can reach out directly.
            </p>
          </div>
          <a
            href="mailto:sathisharunachalam1208@gmail.com?subject=Sponsorship%20Inquiry%20-%20Product%20We%20Use%20Daily"
            className="mt-5 inline-flex items-center text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            Partner with us →
          </a>
        </div>
      </div>
    </section>
  );
}

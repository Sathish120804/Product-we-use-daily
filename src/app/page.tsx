import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { RecentTools } from "@/components/home/RecentTools";
import { FeaturedTools } from "@/components/home/FeaturedTools";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { SupportDeveloper } from "@/components/home/SupportDeveloper";
import { ToolGrid } from "@/components/tools/ToolGrid";
import { GENERAL_FAQS } from "@/data/faq";
import { getImplementedTools, PDF_TOOLS } from "@/data/tools";

export default function HomePage() {
  const implementedTools = getImplementedTools();

  return (
    <>
      <Hero toolCount={implementedTools.length} />

      <RecentTools />

      <FeaturedTools />

      <CategoryGrid />

      {/* Searchable Full PDF Directory */}
      <section
        id="all-tools"
        aria-labelledby="directory-heading"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="mb-6">
          <h2
            id="directory-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Complete PDF Toolkit ({implementedTools.length} Tools)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Filter by category or search by task. Every tool runs locally in your browser.
          </p>
        </div>

        <ToolGrid tools={PDF_TOOLS} />
      </section>

      {/* Privacy-First Commitment Banner */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 rounded-3xl border border-emerald-200/80 bg-emerald-50/60 p-7 dark:border-emerald-900/60 dark:bg-emerald-950/25">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Built Privacy-First From Day One
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Your sensitive PDFs—contracts, IDs, transcripts, invoices—never leave your browser.
                All 55 PDF tools execute client-side using WebAssembly and standard browser APIs.
              </p>
            </div>
          </div>
          <Link
            href="/privacy"
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300"
          >
            Read Privacy Architecture →
          </Link>
        </div>
      </section>

      {/* General FAQ */}
      <section aria-labelledby="home-faq-heading" className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <h2
          id="home-faq-heading"
          className="text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Frequently Asked Questions
        </h2>
        <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {GENERAL_FAQS.map((faq) => (
            <div
              key={faq.question}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <dt className="text-sm font-semibold text-slate-900 dark:text-white">
                {faq.question}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {faq.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <SupportDeveloper />
    </>
  );
}

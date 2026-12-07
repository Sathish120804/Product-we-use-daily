"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Info, ShieldCheck } from "lucide-react";
import type { ToolDefinition } from "@/types/tool";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { Badge } from "@/components/ui/Card";
import { RelatedTools } from "./RelatedTools";
import { recordRecentToolSlug } from "@/lib/utils/recent-tools";

interface ToolLayoutProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export function ToolLayout({ tool, children }: ToolLayoutProps) {
  useEffect(() => {
    recordRecentToolSlug(tool.slug);
  }, [tool.slug]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/tools" className="hover:text-indigo-600 dark:hover:text-indigo-400">
          PDF Tools
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-slate-900 dark:text-white" aria-current="page">
          {tool.name}
        </span>
      </nav>

      {/* Tool Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm dark:bg-indigo-500">
            <ToolIcon name={tool.icon} className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {tool.name}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {tool.longDescription}
            </p>
          </div>
        </div>

        <Badge variant="green" className="self-start shrink-0 py-1 px-3">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Runs locally in browser</span>
        </Badge>
      </div>

      {/* Interactive Tool Workspace */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        {children}
      </div>

      {/* How to Use + Limitations */}
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="how-to-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 id="how-to-heading" className="text-lg font-bold text-slate-900 dark:text-white">
            How to use {tool.name}
          </h2>
          <ol className="mt-4 space-y-3">
            {tool.howToSteps.map((step, index) => (
              <li key={index} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {index + 1}
                </span>
                <span className="pt-0.5 leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="limitations-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2
            id="limitations-heading"
            className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"
          >
            <Info className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>Technical Notes &amp; Limitations</span>
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              <span>All processing executes locally on your device—no files are uploaded to any server.</span>
            </li>
            {tool.limitations.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* FAQs */}
      {tool.faqs.length > 0 && (
        <section
          aria-labelledby="faq-heading"
          className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 id="faq-heading" className="text-lg font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <dl className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {tool.faqs.map((faq, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0">
                <dt className="text-sm font-semibold text-slate-900 dark:text-white">
                  {faq.question}
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Related Tools */}
      <RelatedTools tool={tool} />
    </div>
  );
}

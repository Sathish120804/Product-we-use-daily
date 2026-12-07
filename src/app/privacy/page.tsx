import type { Metadata } from "next";
import Link from "next/link";
import { Lock, ServerOff, ShieldCheck } from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  title: `Privacy Policy | ${SITE_NAME}`,
  description:
    "How Product We Use Daily protects your documents: 100% local browser processing with zero server uploads and zero permanent file storage.",
  alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Privacy Policy &amp; Architecture
        </h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
          Privacy is a core engineering guarantee of Product We Use Daily, not an afterthought.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            icon: <ServerOff className="h-5 w-5 text-emerald-600" />,
            title: "Zero File Uploads",
            desc: "All 55 PDF tools execute inside your browser using JavaScript, Canvas, and WebAssembly.",
          },
          {
            icon: <Lock className="h-5 w-5 text-indigo-600" />,
            title: "No Password Logging",
            desc: "PDF passwords used in Protect, Unlock, Change Password, or Restrict never leave RAM and are never logged.",
          },
          {
            icon: <ShieldCheck className="h-5 w-5 text-blue-600" />,
            title: "No Accounts or Trackers",
            desc: "No sign-up, no analytics of document content, and no third-party ad scripts.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-3">{item.icon}</div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          1. Local vs. Server Processing Breakdown
        </h2>
        <p>
          In the current release, <strong>all 55 PDF tools</strong> process documents 100% locally
          on your device using <code>pdfjs-dist</code>, <code>@cantoo/pdf-lib</code>,{" "}
          <code>mupdf</code> (WebAssembly), and <code>jszip</code>. None of your PDF bytes,
          extracted text, images, or passwords are transmitted to any backend server.
        </p>

        <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
          2. Browser Storage &amp; Memory Cleanup
        </h2>
        <p>
          We only use <code>localStorage</code> for two non-sensitive UI preferences: your light/dark
          theme selection (<code>pwud_theme</code>) and your recently opened tool slugs (
          <code>pwud_recent_tools_v1</code>). Temporary object URLs created for previews and
          downloads are automatically revoked when you reset a tool or close the page.
        </p>

        <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
          3. Contact
        </h2>
        <p>
          For privacy questions, email{" "}
          <a
            href="mailto:sathisharunachalam1208@gmail.com"
            className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            sathisharunachalam1208@gmail.com
          </a>{" "}
          or visit the{" "}
          <Link href="/contact" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            Contact page
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

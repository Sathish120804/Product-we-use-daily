import type { Metadata } from "next";
import { Coffee, Mail } from "lucide-react";
import { BUY_ME_A_COFFEE_URL } from "@/components/layout/Header";
import { SITE_NAME, SITE_URL } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  title: `Contact & Developer | ${SITE_NAME}`,
  description: "Contact Sathish A, independent developer of Product We Use Daily.",
  alternates: { canonical: `${SITE_URL}/contact` },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Contact &amp; Support
      </h1>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Product We Use Daily is built and maintained independently by{" "}
          <strong className="text-slate-900 dark:text-white">Sathish A</strong>. Have a bug report,
          feature request, or ethical sponsorship inquiry? Reach out anytime.
        </p>

        <div className="space-y-3 text-sm">
          <p>
            <strong>Email:</strong>{" "}
            <a
              href="mailto:sathisharunachalam1208@gmail.com"
              className="inline-flex items-center gap-1.5 text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              sathisharunachalam1208@gmail.com
            </a>
          </p>
          <p>
            <strong>X / Twitter:</strong>{" "}
            <a
              href="https://x.com/Sathish06189501"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:underline dark:text-indigo-400"
            >
              https://x.com/Sathish06189501
            </a>
          </p>
          <p>
            <strong>LinkedIn:</strong>{" "}
            <a
              href="https://www.linkedin.com/in/sathish-a-3204aa27b/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:underline dark:text-indigo-400"
            >
              https://www.linkedin.com/in/sathish-a-3204aa27b/
            </a>
          </p>
        </div>

        <div className="pt-2">
          <a
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors"
          >
            <Coffee className="h-4 w-4" aria-hidden="true" />
            <span>Buy Me a Coffee</span>
          </a>
        </div>
      </div>
    </div>
  );
}

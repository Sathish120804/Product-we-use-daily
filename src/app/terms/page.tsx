import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  title: `Terms of Service | ${SITE_NAME}`,
  description: "Terms of service for Product We Use Daily free online PDF toolkit.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Terms of Service
      </h1>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Free Use</h2>
        <p>
          Product We Use Daily provides free online utility tools without requiring registration or
          payment for the PDF toolkit.
        </p>

        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          2. Authorized Document Use
        </h2>
        <p>
          You are solely responsible for the documents you process. Password unlocking and
          permission editing tools require legitimate authorization and the valid document password.
        </p>

        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          3. Verification &amp; Backups
        </h2>
        <p>
          Always keep backups of important original files and inspect processed outputs—especially
          before distributing redacted, encrypted, or flattened legal documents.
        </p>

        <h2 className="text-base font-bold text-slate-900 dark:text-white">4. Disclaimer</h2>
        <p>
          Tools are provided &ldquo;as is&rdquo; without warranties of any kind. Electronic drawn or
          typed signatures are visual representations and are not cryptographic PKI certificates.
        </p>
      </div>
    </div>
  );
}

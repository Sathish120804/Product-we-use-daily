import React from "react";
import Link from "next/link";
import { Coffee, Mail } from "lucide-react";
import { Logo } from "./Logo";
import { BUY_ME_A_COFFEE_URL } from "./Header";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 focus-ring rounded-xl">
              <Logo size={32} />
              <span className="text-base font-bold text-slate-900 dark:text-white">
                Product We Use Daily
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Simple tools. Instant results. No sign-up. Privacy-first PDF utilities that run
              directly inside your browser.
            </p>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Made by an unemployed software engineer — Sathish A
            </p>
          </div>

          {/* Popular PDF Tools */}
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Popular PDF Tools
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/tools/pdf-merge" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Merge PDF
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-compress" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Compress PDF
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-split" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Split PDF
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-editor" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  PDF Editor
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-to-jpg" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  PDF to JPG
                </Link>
              </li>
              <li>
                <Link href="/tools" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                  Browse all PDF tools →
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform & Trust */}
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Platform &amp; Legal
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/privacy" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Contact &amp; Feedback
                </Link>
              </li>
              <li>
                <a
                  href="mailto:sathisharunachalam1208@gmail.com"
                  className="inline-flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>sathisharunachalam1208@gmail.com</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Support & Connect */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Support the Developer
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              If these free tools save you time, consider supporting independent development.
            </p>
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-xs hover:bg-amber-300 transition-colors focus-ring"
            >
              <Coffee className="h-4 w-4" aria-hidden="true" />
              <span>Buy Me a Coffee</span>
            </a>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com/Sathish06189501"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sathish A on X (Twitter)"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-400 dark:hover:text-indigo-400 focus-ring"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/sathish-a-3204aa27b/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sathish A on LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-400 dark:hover:text-indigo-400 focus-ring"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
          <p>&copy; {currentYear} Product We Use Daily. All rights reserved.</p>
          <p>
            100% browser-side PDF processing &middot; No sign-up &middot; Built independently by
            Sathish A
          </p>
        </div>
      </div>
    </footer>
  );
}

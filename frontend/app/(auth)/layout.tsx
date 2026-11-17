import Link from "next/link";
import type { ReactNode } from "react";

import { Brand } from "@/components/brand";
import { Check } from "@/components/icons";

const highlights = [
  "One board per project, with owners and dates on every task",
  "A shared view of what moved, what stalled, and what is next",
  "Friday summaries you can edit and send in a couple of minutes",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden flex-col justify-between bg-ink p-12 text-paper lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full border border-white/10"
        />
        <Link href="/" aria-label="Flowbase home">
          <Brand variant="light" />
        </Link>

        <div className="relative max-w-md">
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-accent">
            From the demo workspace
          </p>
          <blockquote className="mt-5 font-display text-3xl leading-snug text-paper">
            “We went from three status meetings a week to one Friday summary.
            The work didn&apos;t get lighter — we just stopped narrating it
            twice.”
          </blockquote>
          <div className="mt-6 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f6ddd2] text-xs font-semibold text-[#8a3a1e]">
              MC
            </span>
            <div>
              <p className="text-sm font-medium">Maya Chen</p>
              <p className="text-xs text-paper/60">
                Product lead, Northwind Studio
              </p>
            </div>
          </div>

          <ul className="mt-10 space-y-3 border-t border-white/10 pt-8">
            {highlights.map((item) => (
              <li key={item} className="flex gap-3 text-sm text-paper/70">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-paper/40">
          © 2026 Flowbase, Inc. · A fictional product for the Careloop demo.
        </p>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" aria-label="Flowbase home" className="lg:hidden">
            <Brand />
          </Link>
          <Link
            href="/"
            className="ml-auto text-sm text-ink-muted transition-colors hover:text-ink"
          >
            Back to flowbase.app
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </main>

        <footer className="px-5 pb-6 text-center text-xs text-ink-muted sm:px-8">
          This is a UI demo. Accounts are not created and nothing is stored.
        </footer>
      </div>
    </div>
  );
}

import Link from "next/link";

import { Brand } from "@/components/brand";
import { Container } from "@/components/ui/container";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#product" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Pricing", href: "#pricing" },
      { label: "Demo workspace", href: "/dashboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create an account", href: "/signup" },
      { label: "Start a Team trial", href: "/signup" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact support", href: "mailto:support@flowbase.app" },
      { label: "Talk to sales", href: "mailto:sales@flowbase.app" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-paper">
      <Container className="py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
              One calm place for your team&apos;s projects, tasks, and handoffs.
              Built for product teams that would rather ship than status.
            </p>
            <p className="mt-4 text-xs text-ink-muted">
              Questions?{" "}
              <a
                href="mailto:support@flowbase.app"
                className="text-ink-soft underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                support@flowbase.app
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  {column.title}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith("#") ? (
                        <a
                          href={link.href}
                          className="text-sm text-ink-soft transition-colors hover:text-ink"
                        >
                          {link.label}
                        </a>
                      ) : link.href.startsWith("mailto:") ? (
                        <a
                          href={link.href}
                          className="text-sm text-ink-soft transition-colors hover:text-ink"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-sm text-ink-soft transition-colors hover:text-ink"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Flowbase, Inc. All rights reserved.</p>
          <p>
            Flowbase is a fictional product, built as the demo environment for
            Careloop.
          </p>
        </div>
      </Container>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
  type SVGProps,
} from "react";

import { CareloopBrand } from "@/components/careloop/brand";
import {
  ArrowUpRightIcon,
  CloseIcon,
  ConversationsIcon,
  CustomersIcon,
  InfoIcon,
  MailIcon,
  MenuIcon,
  OverviewIcon,
  SettingsIcon,
  TicketsIcon,
} from "@/components/careloop/icons";
import { CareBadge } from "@/components/careloop/ui";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Overview", icon: OverviewIcon },
  {
    href: "/admin/customers",
    label: "Customers",
    icon: CustomersIcon,
  },
  {
    href: "/admin/conversations",
    label: "Conversations",
    icon: ConversationsIcon,
  },
  {
    href: "/admin/tickets",
    label: "Support tickets",
    icon: TicketsIcon,
  },
  { href: "/admin/emails", label: "Email center", icon: MailIcon },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

function isActivePath(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

function SidebarNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Careloop admin" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const active = isActivePath(pathname, item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8125rem] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8fb3ff]/60",
              active
                ? "bg-white/[0.09] font-medium text-white"
                : "text-white/60 hover:bg-white/[0.05] hover:text-white",
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                active ? "text-[#8fb3ff]" : "text-white/40 group-hover:text-white/70",
              )}
            />
            <span className="flex-1 truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarContent({
  pathname,
  onNavigate,
  onClose,
}: {
  pathname: string;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-care-navy text-white">
      <div className="flex items-center justify-between gap-2 px-4 pb-4 pt-5">
        <Link
          href="/admin"
          onClick={onNavigate}
          aria-label="Careloop Admin overview"
          className="min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8fb3ff]/60"
        >
          <CareloopBrand variant="light" />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/55 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="px-3">
        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#2457d6] text-[0.625rem] font-semibold text-white">
              CS
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">
                Careloop Support
              </p>
              <p className="truncate text-[0.625rem] text-white/45">
                API-backed workspace
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
        <p className="px-2 pb-2 text-[0.625rem] font-medium uppercase tracking-[0.14em] text-white/35">
          Workspace
        </p>
        <SidebarNav pathname={pathname} onNavigate={onNavigate} />
      </div>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[0.625rem] font-semibold text-white">
            MC
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-white">Maya Chen</p>
            <p className="truncate text-[0.625rem] text-white/45">Support lead</p>
          </div>
          <span className="rounded border border-white/10 px-1.5 py-0.5 text-[0.5625rem] font-medium uppercase tracking-[0.1em] text-white/40">
            Preview
          </span>
        </div>
        <p className="mt-1 px-1.5 pb-0.5 text-[0.625rem] text-white/30">
          Careloop Admin preview · v0.1
        </p>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const currentLabel =
    NAV_ITEMS.find((item) => isActivePath(pathname, item.href))?.label ??
    "Overview";

  return (
    <div className="min-h-screen bg-care-bg font-sans text-care-ink lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent pathname={pathname} />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-care-navy/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            className="absolute inset-y-0 left-0 w-[286px] max-w-[86vw] shadow-care-float"
          >
            <SidebarContent
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
              onClose={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-care-line bg-care-surface/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-care-line-strong text-care-soft transition-colors hover:bg-care-surface-soft lg:hidden"
          >
            <MenuIcon className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <p className="hidden text-[0.625rem] font-medium uppercase tracking-[0.14em] text-care-muted sm:block">
              Careloop Admin
            </p>
            <p className="truncate text-sm font-semibold text-care-ink">
              {currentLabel}
            </p>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <CareBadge tone="brand" dot className="hidden md:inline-flex">
              API-backed preview
            </CareBadge>
            <Link
              href="/"
              className="hidden items-center gap-1 text-xs font-medium text-care-muted transition-colors hover:text-care-ink sm:inline-flex"
            >
              View customer site
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-care-brand-soft text-[0.625rem] font-semibold text-care-brand-strong"
            >
              MC
            </span>
          </div>
        </header>

        <div className="border-b border-care-line bg-care-brand-soft/70 px-4 py-2 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1340px] flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-[0.6875rem] leading-relaxed text-care-brand-strong sm:text-xs">
              <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                <span className="font-semibold">Live demo workspace.</span>{" "}
                Customers, conversations, tickets, and lifecycle emails come from
                the Careloop API. Agent replies and ticket status changes are saved
                and reach the customer&apos;s chat. Settings is a local preview.
              </span>
            </p>
            <div className="flex shrink-0 items-center gap-2 pl-5 sm:pl-0">
              <span className="text-[0.625rem] text-care-brand-strong/70">
                Demo data only
              </span>
            </div>
          </div>
        </div>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1340px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

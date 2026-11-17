"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ComponentType, type ReactNode, type SVGProps } from "react";

import { Brand } from "@/components/brand";
import { useDemoData } from "@/components/dashboard/demo-data-provider";
import {
  Close,
  Folder,
  Grid,
  Info,
  ListChecks,
  Menu,
  Reset,
  Settings,
  MessageSquare,
  Users,
} from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: Grid },
  { href: "/dashboard/projects", label: "Projects", icon: Folder },
  { href: "/dashboard/tasks", label: "Tasks", icon: ListChecks },
  { href: "/dashboard/team", label: "Team", icon: Users },
  { href: "/dashboard/support", label: "Support", icon: MessageSquare },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

function isActivePath(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
}

function SidebarContent({
  pathname,
  openTasks,
  onNavigate,
  onClose,
}: {
  pathname: string;
  openTasks: number;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const { team } = useDemoData();
  const currentMember = team[0];

  return (
    <div className="flex h-full flex-col bg-ink px-4 py-5 text-paper">
      <div className="flex items-center justify-between px-1">
        <Link
          href="/"
          aria-label="Flowbase home"
          onClick={onNavigate}
          className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          <Brand variant="light" />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-paper/60 transition-colors hover:bg-white/10 hover:text-paper lg:hidden"
          >
            <Close className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.04] p-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-paper text-[0.6875rem] font-semibold text-ink">
            N
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">Northwind Studio</p>
            <p className="text-[0.625rem] text-paper/50">Team plan · 6 members</p>
          </div>
        </div>
      </div>

      <nav aria-label="Workspace" className="mt-6 flex-1">
        <p className="px-2 pb-2 text-[0.625rem] font-medium uppercase tracking-[0.14em] text-paper/40">
          Workspace
        </p>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const active = isActivePath(pathname, item.href);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8125rem] transition-colors",
                    active
                      ? "bg-paper font-medium text-ink shadow-sm"
                      : "text-paper/65 hover:bg-white/[0.07] hover:text-paper",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {item.href === "/dashboard/tasks" && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[0.5625rem] font-medium",
                        active
                          ? "bg-ink/[0.08] text-ink-soft"
                          : "bg-white/10 text-paper/60",
                      )}
                    >
                      {openTasks}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[0.625rem] uppercase tracking-[0.12em] text-paper/45">
            Team trial
          </p>
          <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[0.5625rem] font-medium text-accent">
            7 days left
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-paper/70">
          Unlimited projects, guests, and Friday summaries are included.
        </p>
        <Link
          href="/#pricing"
          onClick={onNavigate}
          className="mt-3 inline-flex text-[0.6875rem] font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:text-paper"
        >
          Compare plans
        </Link>
      </div>

      <div className="mt-3 flex items-center gap-2.5 rounded-lg px-1 py-2">
        <Avatar member={currentMember} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium">{currentMember.name}</p>
          <p className="truncate text-[0.625rem] text-paper/45">
            {currentMember.role}
          </p>
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resetNotice, setResetNotice] = useState("");
  const { tasks, team, resetDemoData } = useDemoData();
  const openTasks = tasks.filter((task) => task.status !== "done").length;
  const currentMember = team[0];

  const currentLabel =
    navItems.find((item) => isActivePath(pathname, item.href))?.label ??
    "Workspace";

  function handleReset() {
    resetDemoData();
    setResetNotice("Demo data reset to its original sample values.");
  }

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent pathname={pathname} openTasks={openTasks} />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-ink/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Workspace navigation"
            className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-float"
          >
            <SidebarContent
              pathname={pathname}
              openTasks={openTasks}
              onNavigate={() => setMobileOpen(false)}
              onClose={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-paper/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-ink lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <p className="hidden text-[0.625rem] font-medium uppercase tracking-[0.14em] text-ink-muted sm:block">
              Northwind Studio
            </p>
            <p className="truncate text-sm font-medium text-ink">
              {currentLabel}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            <Badge tone="neutral" dot className="hidden sm:inline-flex">
              Demo data
            </Badge>
            <Link
              href="/"
              className="hidden text-xs font-medium text-ink-muted transition-colors hover:text-ink sm:inline-flex"
            >
              Back to site
            </Link>
            <Avatar member={currentMember} size="sm" />
          </div>
        </header>

        <div className="border-b border-line bg-amber-soft/60 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1180px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-amber">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                <span className="font-medium">Demo workspace.</span> Sample
                projects, tasks, and teammates. Changes stay in this browser
                tab and reset on refresh.
              </span>
            </p>
            <div className="flex shrink-0 items-center gap-3 pl-5 sm:pl-0">
              {resetNotice && (
                <span role="status" className="text-[0.6875rem] text-amber">
                  {resetNotice}
                </span>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-amber underline decoration-amber/40 underline-offset-4 transition-colors hover:text-ink"
              >
                <Reset className="h-3 w-3" />
                Reset demo data
              </button>
            </div>
          </div>
        </div>

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mx-auto max-w-[1180px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

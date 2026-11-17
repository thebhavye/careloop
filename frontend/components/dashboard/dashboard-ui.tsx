import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-ink-muted">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 font-display text-4xl leading-[1.05] tracking-[-0.01em] text-ink sm:text-[2.75rem]">
          {title}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
          {description}
        </p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-line bg-paper-raised shadow-card",
        className,
      )}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            {title && (
              <h2 className="text-sm font-semibold text-ink">{title}</h2>
            )}
            {description && (
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {description}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
      <div className={cn("p-5 sm:p-6", bodyClassName)}>{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: number | string;
  hint: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-paper-raised p-5 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-ink-muted">
          {label}
        </p>
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-ink/[0.05] text-ink-soft">
          {icon}
        </span>
      </div>
      <p className="mt-3 font-display text-4xl leading-none text-ink">{value}</p>
      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{hint}</p>
    </div>
  );
}

export function SectionLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-ink-muted",
        className,
      )}
    >
      {children}
    </p>
  );
}

import Link from "next/link";
import type {
  ButtonHTMLAttributes,
  ComponentProps,
  ComponentType,
  ReactNode,
  SVGProps,
} from "react";

import {
  ChevronDownIcon,
  CloseIcon,
  SearchIcon,
} from "@/components/careloop/icons";
import {
  CONVERSATION_STATUS_LABELS,
  CUSTOMER_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
} from "@/lib/careloop/demo-data";
import type {
  ConversationStatus,
  CustomerStatus,
  EmailFlowStatus,
  TicketPriority,
  TicketStatus,
} from "@/lib/careloop/types";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "brand" | "green" | "amber" | "red" | "navy";

const badgeTones: Record<Tone, string> = {
  neutral: "border-care-line bg-care-surface-soft text-care-soft",
  brand: "border-transparent bg-care-brand-soft text-care-brand-strong",
  green: "border-transparent bg-care-green-soft text-care-green",
  amber: "border-transparent bg-care-amber-soft text-care-amber",
  red: "border-transparent bg-care-red-soft text-care-red",
  navy: "border-transparent bg-care-navy text-white",
};

const dotTones: Record<Tone, string> = {
  neutral: "bg-care-muted",
  brand: "bg-care-brand",
  green: "bg-care-green",
  amber: "bg-care-amber",
  red: "bg-care-red",
  navy: "bg-care-navy",
};

export function CareBadge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[0.6875rem] font-medium leading-none whitespace-nowrap",
        badgeTones[tone],
        className,
      )}
    >
      {dot && (
        <span className={cn("h-1.5 w-1.5 rounded-full", dotTones[tone])} />
      )}
      {children}
    </span>
  );
}

const customerTones: Record<CustomerStatus, Tone> = {
  active: "green",
  trialing: "brand",
  inactive: "amber",
  churned: "neutral",
};

const conversationTones: Record<ConversationStatus, Tone> = {
  open: "brand",
  waiting: "amber",
  resolved: "green",
};

const ticketStatusTones: Record<TicketStatus, Tone> = {
  open: "brand",
  in_progress: "amber",
  waiting: "neutral",
  resolved: "green",
};

const priorityTones: Record<TicketPriority, Tone> = {
  low: "neutral",
  normal: "brand",
  high: "amber",
  urgent: "red",
};

const flowTones: Record<EmailFlowStatus, Tone> = {
  live: "green",
  paused: "amber",
  draft: "neutral",
};

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <CareBadge tone={customerTones[status]} dot>
      {CUSTOMER_STATUS_LABELS[status]}
    </CareBadge>
  );
}

export function ConversationStatusBadge({
  status,
}: {
  status: ConversationStatus;
}) {
  return (
    <CareBadge tone={conversationTones[status]} dot>
      {CONVERSATION_STATUS_LABELS[status]}
    </CareBadge>
  );
}

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return (
    <CareBadge tone={ticketStatusTones[status]} dot>
      {TICKET_STATUS_LABELS[status]}
    </CareBadge>
  );
}

export function TicketPriorityBadge({
  priority,
}: {
  priority: TicketPriority;
}) {
  return (
    <CareBadge tone={priorityTones[priority]}>
      {TICKET_PRIORITY_LABELS[priority]}
    </CareBadge>
  );
}

export function EmailFlowStatusBadge({ status }: { status: EmailFlowStatus }) {
  return (
    <CareBadge tone={flowTones[status]} dot>
      {status === "live" ? "Live" : status === "paused" ? "Paused" : "Draft"}
    </CareBadge>
  );
}

const emailEventTones: Record<string, Tone> = {
  opened: "green",
  delivered: "brand",
  sent: "neutral",
  bounced: "red",
  logged: "brand",
  failed: "red",
};

export function EmailEventStatusBadge({ status }: { status: string }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <CareBadge tone={emailEventTones[status] ?? "neutral"} dot>
      {label}
    </CareBadge>
  );
}

export function DemoTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-care-line bg-care-surface-soft px-1.5 py-0.5 text-[0.5625rem] font-medium uppercase tracking-[0.12em] text-care-muted",
        className,
      )}
    >
      <span className="h-1 w-1 rounded-full bg-care-brand" />
      Demo
    </span>
  );
}

export function CareCard({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
}) {
  const Component = as;
  return (
    <Component
      className={cn(
        "rounded-xl border border-care-line bg-care-surface shadow-care-card",
        className,
      )}
    >
      {children}
    </Component>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-2xl">
        {eyebrow && (
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-care-muted">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 text-[1.375rem] font-semibold leading-tight tracking-[-0.015em] text-care-ink sm:text-2xl">
          {title}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-care-muted">
          {description}
        </p>
        {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

export function SectionHeading({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 border-b border-care-line px-4 py-3.5 sm:px-5",
        className,
      )}
    >
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-care-ink">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs leading-relaxed text-care-muted">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  helper,
  icon: IconComponent,
  tone = "brand",
  footer,
}: {
  label: string;
  value: string;
  helper: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone?: Tone;
  footer?: ReactNode;
}) {
  return (
    <CareCard className="flex flex-col p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-care-muted">{label}</p>
        <span
          className={cn(
            "inline-flex h-8 w-8 items-center justify-center rounded-lg",
            tone === "brand" && "bg-care-brand-soft text-care-brand",
            tone === "green" && "bg-care-green-soft text-care-green",
            tone === "amber" && "bg-care-amber-soft text-care-amber",
            tone === "red" && "bg-care-red-soft text-care-red",
            tone === "neutral" && "bg-care-surface-soft text-care-soft",
            tone === "navy" && "bg-care-navy text-white",
          )}
        >
          <IconComponent className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-care-ink">
        {value}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-care-muted">{helper}</p>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-care-line pt-2.5">
        {footer ?? <span className="text-[0.6875rem] text-care-muted">No recent activity</span>}
      </div>
    </CareCard>
  );
}

const avatarTones = [
  "bg-care-brand-soft text-care-brand-strong",
  "bg-care-green-soft text-care-green",
  "bg-care-amber-soft text-care-amber",
  "bg-care-surface-soft text-care-soft",
];

const avatarSizes = {
  xs: "h-7 w-7 text-[0.625rem]",
  sm: "h-8 w-8 text-[0.6875rem]",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
};

export function CustomerAvatar({
  id,
  name,
  size = "md",
  className,
}: {
  id: number;
  name: string;
  size?: keyof typeof avatarSizes;
  className?: string;
}) {
  const label = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        avatarTones[id % avatarTones.length],
        avatarSizes[size],
        className,
      )}
    >
      {label}
    </span>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder = "Search",
  label = "Search",
  id,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  id?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-care-muted" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-10 w-full rounded-lg border border-care-line-strong bg-care-surface pl-9 pr-9 text-sm text-care-ink transition-colors placeholder:text-care-muted/80 focus-visible:border-care-brand/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-care-brand/20 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-care-muted transition-colors hover:bg-care-surface-soft hover:text-care-ink"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-1 rounded-lg border border-care-line bg-care-surface-soft p-1"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-care-brand/30",
              active
                ? "bg-care-surface text-care-ink shadow-sm"
                : "text-care-muted hover:text-care-ink",
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span
                className={cn(
                  "rounded px-1 py-0.5 text-[0.625rem] tabular-nums",
                  active
                    ? "bg-care-brand-soft text-care-brand-strong"
                    : "bg-care-line/70 text-care-muted",
                )}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function FilterSelect<T extends string>({
  value,
  onChange,
  options,
  label,
  id,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string }>;
  label: string;
  id: string;
}) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="h-10 w-full appearance-none rounded-lg border border-care-line-strong bg-care-surface pl-3 pr-9 text-sm text-care-ink transition-colors focus-visible:border-care-brand/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-care-brand/20"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-care-muted" />
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-5 py-12 text-center",
        className,
      )}
    >
      {icon && (
        <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-care-line bg-care-surface-soft text-care-muted">
          {icon}
        </span>
      )}
      <p className="text-sm font-semibold text-care-ink">{title}</p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-care-muted">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

type CareButtonVariant = "primary" | "secondary" | "ghost";
type CareButtonSize = "sm" | "md";

const buttonVariants: Record<CareButtonVariant, string> = {
  primary:
    "bg-care-brand text-white hover:bg-care-brand-strong disabled:bg-care-brand/60",
  secondary:
    "border border-care-line-strong bg-care-surface text-care-ink hover:bg-care-surface-soft",
  ghost: "text-care-soft hover:bg-care-surface-soft hover:text-care-ink",
};

const buttonSizes: Record<CareButtonSize, string> = {
  sm: "h-8 px-2.5 text-xs",
  md: "h-10 px-3.5 text-sm",
};

export function careButtonClasses(
  variant: CareButtonVariant = "primary",
  size: CareButtonSize = "sm",
  className?: string,
) {
  return cn(
    "inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-care-brand/30 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-60",
    buttonVariants[variant],
    buttonSizes[size],
    className,
  );
}

export function CareButton({
  variant = "primary",
  size = "sm",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: CareButtonVariant;
  size?: CareButtonSize;
}) {
  return (
    <button
      type={type}
      className={careButtonClasses(variant, size, className)}
      {...props}
    />
  );
}

export function CareButtonLink({
  variant = "secondary",
  size = "sm",
  className,
  ...props
}: ComponentProps<typeof Link> & {
  variant?: CareButtonVariant;
  size?: CareButtonSize;
}) {
  return (
    <Link className={careButtonClasses(variant, size, className)} {...props} />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  id,
  disabled = false,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description: string;
  id: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-5 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <span
          id={`${id}-label`}
          className="block text-sm font-medium text-care-ink"
        >
          {label}
        </span>
        <p className="mt-0.5 text-xs leading-relaxed text-care-muted">
          {description}
        </p>
      </div>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-care-brand/30 focus-visible:ring-offset-2 focus-visible:ring-offset-care-surface disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-care-brand" : "bg-care-line-strong",
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
            checked && "translate-x-5",
          )}
        />
      </button>
    </div>
  );
}

export function MetaItem({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div>
      <dt className="text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-care-muted">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-care-ink">{value}</dd>
    </div>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-care-line", className)} />;
}

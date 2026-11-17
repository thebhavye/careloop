import { cn } from "@/lib/utils";

export function CareloopMark({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("h-8 w-8 shrink-0", className)}
    >
      <rect width="32" height="32" rx="9" fill="#2457d6" />
      <path
        d="M21.5 11.6a6.4 6.4 0 1 0 0 8.8"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M11.4 12.2a5.1 5.1 0 1 0 0 7.6"
        fill="none"
        stroke="#a9c0f6"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CareloopBrand({
  variant = "dark",
  className,
  markClassName,
  showAdmin = true,
}: {
  variant?: "dark" | "light";
  className?: string;
  markClassName?: string;
  showAdmin?: boolean;
}) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      <CareloopMark className={markClassName} />
      <span className="flex min-w-0 items-center gap-2">
        <span
          className={cn(
            "truncate text-[1.0625rem] font-semibold tracking-tight",
            variant === "dark" ? "text-care-ink" : "text-white",
          )}
        >
          Careloop
        </span>
        {showAdmin && (
          <span
            className={cn(
              "rounded-md border px-1.5 py-0.5 text-[0.5625rem] font-medium uppercase tracking-[0.12em]",
              variant === "dark"
                ? "border-care-line-strong bg-care-surface-soft text-care-muted"
                : "border-white/15 bg-white/[0.06] text-white/55",
            )}
          >
            Admin
          </span>
        )}
      </span>
    </span>
  );
}

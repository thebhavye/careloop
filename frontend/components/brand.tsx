import { cn } from "@/lib/utils";

export function LogoMark({
  variant = "dark",
  className,
}: {
  variant?: "dark" | "light";
  className?: string;
}) {
  const tile = variant === "dark" ? "#10201a" : "#f6f3ec";
  const line = variant === "dark" ? "#f6f3ec" : "#10201a";

  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("h-8 w-8 shrink-0", className)}
    >
      <rect width="32" height="32" rx="9" fill={tile} />
      <path
        d="M9 11.5h8.5a4 4 0 0 1 0 8H14"
        fill="none"
        stroke={line}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M9 21h6"
        fill="none"
        stroke="#de5a32"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Brand({
  variant = "dark",
  className,
  markClassName,
}: {
  variant?: "dark" | "light";
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark variant={variant} className={markClassName} />
      <span
        className={cn(
          "text-[1.0625rem] font-semibold tracking-tight",
          variant === "dark" ? "text-ink" : "text-paper",
        )}
      >
        Flowbase
      </span>
    </span>
  );
}

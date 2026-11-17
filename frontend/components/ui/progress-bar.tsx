import { cn } from "@/lib/utils";

const tones = {
  moss: "bg-moss",
  accent: "bg-accent",
  azure: "bg-azure",
  amber: "bg-amber",
  ink: "bg-ink",
};

export function ProgressBar({
  value,
  tone = "moss",
  className,
}: {
  value: number;
  tone?: keyof typeof tones;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.08]",
        className,
      )}
    >
      <div
        className={cn("h-full rounded-full", tones[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

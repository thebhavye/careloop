import type { AvatarTone, TeamMember } from "@/lib/types";
import { cn } from "@/lib/utils";

const toneStyles: Record<AvatarTone, string> = {
  clay: "bg-[#f6ddd2] text-[#8a3a1e]",
  moss: "bg-[#dcebe2] text-[#235741]",
  azure: "bg-[#dfe9f7] text-[#2a4f85]",
  amber: "bg-[#f4e7c8] text-[#7a5310]",
  plum: "bg-[#eadff0] text-[#5d3a6e]",
  slate: "bg-[#e5e7e4] text-[#3f4c47]",
};

const sizeStyles = {
  xs: "h-6 w-6 text-[0.625rem]",
  sm: "h-8 w-8 text-[0.6875rem]",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
};

export function Avatar({
  member,
  size = "md",
  className,
  ring = false,
}: {
  member: TeamMember;
  size?: keyof typeof sizeStyles;
  className?: string;
  ring?: boolean;
}) {
  return (
    <span
      role="img"
      aria-label={member.name}
      title={member.name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        toneStyles[member.tone],
        sizeStyles[size],
        ring && "ring-2 ring-paper",
        className,
      )}
    >
      {member.initials}
    </span>
  );
}

export function AvatarStack({
  members,
  max = 3,
  size = "sm",
  ringColor = "ring-paper",
}: {
  members: TeamMember[];
  max?: number;
  size?: keyof typeof sizeStyles;
  ringColor?: string;
}) {
  const visible = members.slice(0, max);
  const remaining = members.length - visible.length;

  return (
    <span className="flex items-center">
      {visible.map((member, index) => (
        <Avatar
          key={member.id}
          member={member}
          size={size}
          className={cn("ring-2", ringColor, index > 0 && "-ml-2")}
        />
      ))}
      {remaining > 0 && (
        <span
          className={cn(
            "-ml-2 inline-flex items-center justify-center rounded-full bg-line font-semibold text-ink-soft ring-2",
            ringColor,
            sizeStyles[size],
          )}
        >
          +{remaining}
        </span>
      )}
    </span>
  );
}

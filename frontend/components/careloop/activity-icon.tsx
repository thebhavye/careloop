import {
  ConversationsIcon,
  MailIcon,
  TicketsIcon,
} from "@/components/careloop/icons";
import type { ActivityKind } from "@/lib/careloop/types";
import { cn } from "@/lib/utils";

const icons = {
  conversation: ConversationsIcon,
  ticket: TicketsIcon,
  email: MailIcon,
} satisfies Record<ActivityKind, typeof ConversationsIcon>;

const tones: Record<ActivityKind, string> = {
  conversation: "bg-care-brand-soft text-care-brand",
  ticket: "bg-care-amber-soft text-care-amber",
  email: "bg-care-green-soft text-care-green",
};

export function ActivityIcon({
  kind,
  className,
}: {
  kind: ActivityKind;
  className?: string;
}) {
  const Icon = icons[kind];
  return (
    <span
      className={cn(
        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
        tones[kind],
        className,
      )}
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

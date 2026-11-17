import type { Metadata } from "next";

import { TicketsView } from "@/components/careloop/tickets-view";

export const metadata: Metadata = {
  title: "Support tickets",
  description:
    "Filter Careloop support tickets by priority and status and inspect API record details.",
};

export default function CareloopTicketsPage() {
  return <TicketsView />;
}

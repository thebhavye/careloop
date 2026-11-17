import type { Metadata } from "next";

import { TeamView } from "@/components/dashboard/team-view";

export const metadata: Metadata = {
  title: "Team",
  description:
    "Meet the six members of the Northwind Studio demo workspace and their current workload.",
};

export default function TeamPage() {
  return <TeamView />;
}

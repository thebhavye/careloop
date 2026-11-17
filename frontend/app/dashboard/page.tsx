import type { Metadata } from "next";

import { OverviewView } from "@/components/dashboard/overview-view";

export const metadata: Metadata = {
  title: "Overview",
  description:
    "A weekly overview of projects, tasks, and activity in the Flowbase demo workspace.",
};

export default function DashboardPage() {
  return <OverviewView />;
}

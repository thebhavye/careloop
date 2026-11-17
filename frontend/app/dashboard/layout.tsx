import type { Metadata } from "next";
import type { ReactNode } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DemoDataProvider } from "@/components/dashboard/demo-data-provider";

export const metadata: Metadata = {
  description:
    "Explore the Northwind Studio demo workspace in Flowbase: projects, tasks, team, and settings.",
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <DemoDataProvider>
      <DashboardShell>{children}</DashboardShell>
    </DemoDataProvider>
  );
}

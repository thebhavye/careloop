import type { Metadata } from "next";

import { OverviewView } from "@/components/careloop/overview-view";

export const metadata: Metadata = {
  title: { absolute: "Overview · Careloop Admin" },
  description:
    "Database-backed overview of Careloop customers, conversations, and support tickets.",
};

export default function CareloopOverviewPage() {
  return <OverviewView />;
}

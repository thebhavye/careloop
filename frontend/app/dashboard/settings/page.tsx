import type { Metadata } from "next";

import { SettingsView } from "@/components/dashboard/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description:
    "Workspace details, notification preferences, plan information, and demo data controls.",
};

export default function SettingsPage() {
  return <SettingsView />;
}

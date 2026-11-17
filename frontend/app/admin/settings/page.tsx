import type { Metadata } from "next";

import { SettingsView } from "@/components/careloop/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description:
    "Demo Careloop workspace, support, notification, and integration settings.",
};

export default function CareloopSettingsPage() {
  return <SettingsView />;
}

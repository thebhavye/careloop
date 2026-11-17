import type { Metadata } from "next";

import { EmailsView } from "@/components/careloop/emails-view";

export const metadata: Metadata = {
  title: "Email center",
  description:
    "Preview sample Careloop lifecycle email flows, triggers, and message content.",
};

export default function CareloopEmailsPage() {
  return <EmailsView />;
}

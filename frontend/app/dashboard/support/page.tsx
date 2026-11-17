import type { Metadata } from "next";

import { SupportChatView } from "@/components/dashboard/support-chat-view";

export const metadata: Metadata = {
  title: "Support",
  description: "Get help with Flowbase from the Careloop support assistant.",
};

export default function SupportPage() {
  return <SupportChatView />;
}

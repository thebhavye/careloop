import type { Metadata } from "next";

import { ConversationsView } from "@/components/careloop/conversations-view";

export const metadata: Metadata = {
  title: "Conversations",
  description:
    "Browse Careloop conversation records and inspect the read-only details available from the API.",
};

export default function CareloopConversationsPage() {
  return <ConversationsView />;
}

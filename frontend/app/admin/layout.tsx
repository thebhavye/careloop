import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AdminShell } from "@/components/careloop/admin-shell";

export const metadata: Metadata = {
  title: {
    default: "Careloop Admin",
    template: "%s · Careloop Admin",
  },
  description:
    "Careloop Admin demo: customers, conversations, support tickets, lifecycle email, and workspace settings.",
};

export default function CareloopAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}

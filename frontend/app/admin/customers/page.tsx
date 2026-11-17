import type { Metadata } from "next";

import { CustomersView } from "@/components/careloop/customers-view";

export const metadata: Metadata = {
  title: "Customers",
  description:
    "Search the Careloop customer directory and review customer records from the connected API.",
};

export default function CareloopCustomersPage() {
  return <CustomersView />;
}

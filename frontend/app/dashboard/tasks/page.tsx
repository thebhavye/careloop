import type { Metadata } from "next";

import { TasksView } from "@/components/dashboard/tasks-view";

export const metadata: Metadata = {
  title: "Tasks",
  description:
    "Search, filter, create, and update tasks in the Flowbase demo workspace.",
};

export default function TasksPage() {
  return <TasksView />;
}

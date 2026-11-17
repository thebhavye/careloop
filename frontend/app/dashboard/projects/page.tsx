import type { Metadata } from "next";

import { ProjectsView } from "@/components/dashboard/projects-view";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Browse, search, and filter the five sample projects in the Flowbase demo workspace.",
};

export default function ProjectsPage() {
  return <ProjectsView />;
}

export type ProjectStatus = "active" | "planning" | "paused" | "completed";

export type TaskStatus = "todo" | "in_progress" | "in_review" | "done";

export type TaskPriority = "low" | "medium" | "high";

export type AvatarTone = "clay" | "moss" | "azure" | "amber" | "plum" | "slate";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  timezone: string;
  initials: string;
  tone: AvatarTone;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  dueDate: string;
  tone: AvatarTone;
  memberIds: string[];
}

export interface Task {
  id: string;
  title: string;
  projectId: string;
  assigneeId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

export interface NewTaskInput {
  title: string;
  projectId: string;
  assigneeId: string;
  priority: TaskPriority;
  dueDate: string;
}

export interface Activity {
  id: string;
  memberId: string;
  action: string;
  target: string;
  time: string;
}

// Mirrors the Prisma enums in task-service.
export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export type ProjectColor = "teal" | "purple" | "amber";

export interface Project {
  id: string;
  name: string;
  color: ProjectColor;
}

export interface Assignee {
  id: string;
  name: string;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string; // ISO date
  assignee?: Assignee;
}

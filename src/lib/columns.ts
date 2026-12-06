import type { TaskStatus } from "./types";

// Kanban columns, in board order. Shared by server and client components.
export const COLUMNS: { status: TaskStatus; title: string; dot: string }[] = [
  { status: "TODO", title: "To do", dot: "bg-status-todo" },
  { status: "IN_PROGRESS", title: "In progress", dot: "bg-status-progress" },
  { status: "DONE", title: "Done", dot: "bg-status-done" },
];

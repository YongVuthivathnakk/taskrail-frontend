// Placeholder data until the frontend is wired to the Task and User services.
import type { Assignee, Project, Task } from "./types";

export const currentUser = { name: "Rina Sok", team: "DevOps team" };

export const projects: Project[] = [
  { id: "p1", name: "TaskRail platform", color: "teal" },
  { id: "p2", name: "Observability", color: "purple" },
  { id: "p3", name: "Final report", color: "amber" },
];

const sokha: Assignee = { id: "u1", name: "Sokha Chan" };
const dara: Assignee = { id: "u2", name: "Dara Kim" };
const rina: Assignee = { id: "u3", name: "Rina Sok" };

export const tasks: Task[] = [
  {
    id: "t1",
    title: "Design login page",
    status: "TODO",
    priority: "MEDIUM",
    dueDate: "2026-12-10",
    assignee: sokha,
  },
  {
    id: "t2",
    title: "Set up CI pipeline",
    status: "TODO",
    priority: "HIGH",
    dueDate: "2026-12-09",
    assignee: rina,
  },
  { id: "t3", title: "Write Prisma migrations", status: "TODO", priority: "LOW", assignee: dara },
  {
    id: "t4",
    title: "User service auth (JWT)",
    status: "IN_PROGRESS",
    priority: "HIGH",
    dueDate: "2026-12-08",
    assignee: dara,
  },
  {
    id: "t5",
    title: "Kanban board drag and drop",
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    dueDate: "2026-12-12",
    assignee: sokha,
  },
  { id: "t6", title: "Docker Compose stack", status: "DONE", priority: "MEDIUM", assignee: rina },
  { id: "t7", title: "Project brief", status: "DONE", priority: "LOW", dueDate: "2026-12-01" },
];

export const unreadNotifications = 3;

// Shared state and rules of the in-browser demo backend (NEXT_PUBLIC_USE_MOCK=true): the seed, the
// localStorage "database", and the same team checks the real services make (API.md at the repo root).
import type { Notification, Project, Task, TeamRole, TeamSummary, User } from "@/lib/types";
import { ApiError } from "./http";
import { getTokens } from "./tokens";

export interface MockTeam {
  id: string;
  name: string;
  isDefault: boolean;
  deletedAt: string | null; // soft delete, like the User service
}

export interface Db {
  users: User[];
  teams: MockTeam[];
  members: { teamId: string; userId: string; role: TeamRole }[];
  projects: Project[];
  tasks: Task[];
  notifications: Notification[];
}

// Bump the version when the seed changes, so browsers with old demo data get the new seed.
const KEY = "taskrail.mockdb.v3";
const OLD_KEYS = ["taskrail.mockdb", "taskrail.mockdb.v2"];
export const now = () => new Date().toISOString();
export const id = () => crypto.randomUUID();
const daysFromNow = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();
const delay = () => new Promise((r) => setTimeout(r, 150));

export function seed(): Db {
  const users: User[] = [
    { id: "u1", name: "Rina Sok", email: "demo@taskrail.dev" },
    { id: "u2", name: "Sokha Chan", email: "sokha@taskrail.dev" },
    { id: "u3", name: "Dara Kim", email: "dara@taskrail.dev" },
  ];
  let order = 0; // seed tasks keep the order they are listed in
  const task = (t: Partial<Task> & Pick<Task, "id" | "title" | "projectId">): Task => ({
    description: null,
    status: "TODO",
    priority: "MEDIUM",
    position: order++,
    dueDate: null,
    assigneeId: null,
    createdById: "u1",
    createdAt: now(),
    updatedAt: now(),
    ...t,
  });
  return {
    users,
    // The demo user (u1) is OWNER of "My team", MEMBER of "DevOps Class" and ADMIN of "Capstone".
    teams: [
      { id: "team1", name: "My team", isDefault: true, deletedAt: null },
      { id: "team2", name: "DevOps Class", isDefault: false, deletedAt: null },
      { id: "team3", name: "Capstone", isDefault: false, deletedAt: null },
    ],
    members: [
      { teamId: "team1", userId: "u1", role: "OWNER" },
      { teamId: "team1", userId: "u2", role: "MEMBER" },
      { teamId: "team1", userId: "u3", role: "MEMBER" },
      { teamId: "team2", userId: "u2", role: "OWNER" },
      { teamId: "team2", userId: "u3", role: "ADMIN" },
      { teamId: "team2", userId: "u1", role: "MEMBER" },
      { teamId: "team3", userId: "u3", role: "OWNER" },
      { teamId: "team3", userId: "u1", role: "ADMIN" },
      { teamId: "team3", userId: "u2", role: "MEMBER" },
    ],
    projects: [
      { id: "p1", name: "TaskRail platform", teamId: "team1", createdAt: now() },
      { id: "p2", name: "Observability", teamId: "team1", createdAt: now() },
      { id: "p3", name: "Final report", teamId: "team1", createdAt: now() },
      { id: "p4", name: "Lab exercises", teamId: "team2", createdAt: now() },
      { id: "p5", name: "Capstone app", teamId: "team3", createdAt: now() },
    ],
    tasks: [
      task({
        id: "t1",
        title: "Design login page",
        projectId: "p1",
        dueDate: daysFromNow(4),
        assigneeId: "u2",
        description: "Two-column layout from the mockup: brand panel and form card.",
      }),
      task({
        id: "t2",
        title: "Set up CI pipeline",
        projectId: "p1",
        priority: "HIGH",
        dueDate: daysFromNow(3),
        assigneeId: "u1",
        description: "Lint, test, Gitleaks, Semgrep, build images, Trivy.",
      }),
      task({
        id: "t3",
        title: "Write Prisma migrations",
        projectId: "p1",
        priority: "LOW",
        assigneeId: "u3",
      }),
      task({
        id: "t4",
        title: "User service auth (JWT)",
        projectId: "p1",
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: daysFromNow(2),
        assigneeId: "u3",
      }),
      task({
        id: "t5",
        title: "Kanban board drag and drop",
        projectId: "p1",
        status: "IN_PROGRESS",
        dueDate: daysFromNow(6),
        assigneeId: "u2",
      }),
      task({
        id: "t6",
        title: "Docker Compose stack",
        projectId: "p1",
        status: "DONE",
        assigneeId: "u1",
      }),
      task({
        id: "t7",
        title: "Project brief",
        projectId: "p1",
        status: "DONE",
        priority: "LOW",
        dueDate: daysFromNow(-5),
      }),
      task({
        id: "t8",
        title: "Add Loki and Promtail",
        projectId: "p2",
        priority: "HIGH",
        assigneeId: "u1",
      }),
      task({ id: "t9", title: "Grafana dashboards", projectId: "p2", dueDate: daysFromNow(8) }),
      task({
        id: "t10",
        title: "Architecture diagram",
        projectId: "p3",
        status: "IN_PROGRESS",
        assigneeId: "u2",
      }),
      task({
        id: "t11",
        title: "Lab 5: Docker networking",
        projectId: "p4",
        status: "IN_PROGRESS",
        dueDate: daysFromNow(2),
        assigneeId: "u1",
      }),
      task({ id: "t12", title: "Write lab report", projectId: "p4", assigneeId: "u3" }),
      task({
        id: "t13",
        title: "Pick capstone topic",
        projectId: "p5",
        status: "DONE",
        assigneeId: "u1",
      }),
      task({
        id: "t14",
        title: "Wireframes",
        projectId: "p5",
        priority: "HIGH",
        dueDate: daysFromNow(5),
        assigneeId: "u3",
      }),
    ],
    notifications: [
      {
        id: id(),
        userId: "u1",
        type: "TASK_ASSIGNED",
        message: 'Sokha Chan assigned you "Set up CI pipeline"',
        readAt: null,
        createdAt: daysFromNow(-0.1),
      },
      {
        id: id(),
        userId: "u1",
        type: "TASK_COMPLETED",
        message: '"Docker Compose stack" was moved to Done',
        readAt: null,
        createdAt: daysFromNow(-1),
      },
      {
        id: id(),
        userId: "u1",
        type: "TASK_ASSIGNED",
        message: 'Dara Kim assigned you "Add Loki and Promtail"',
        readAt: daysFromNow(-1),
        createdAt: daysFromNow(-2),
      },
    ],
  };
}

export function load(): Db {
  OLD_KEYS.forEach((k) => localStorage.removeItem(k));
  const raw = localStorage.getItem(KEY);
  if (raw) {
    const db = JSON.parse(raw) as Db;
    db.tasks.forEach((t, i) => (t.position ??= i)); // data saved before tasks had a position
    return db;
  }
  const db = seed();
  save(db);
  return db;
}

function save(db: Db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

/** Runs fn against the db, saves, and simulates network latency. */
export async function tx<T>(fn: (db: Db) => T): Promise<T> {
  await delay();
  const db = load();
  const result = fn(db);
  save(db);
  return structuredClone(result);
}

// Mock tokens are just "mock.<userId>" (the real ones are JWTs).
export function currentUserId(db: Db): string {
  const userId = getTokens()?.accessToken.replace(/^mock\./, "");
  if (!userId || !db.users.some((u) => u.id === userId)) throw new ApiError(401, "Unauthorized");
  return userId;
}

/** Teams the user is in (deleted ones left out), default team first. */
export function teamsOf(db: Db, userId: string): TeamSummary[] {
  return db.members
    .filter((m) => m.userId === userId)
    .map((m) => ({ member: m, team: db.teams.find((t) => t.id === m.teamId)! }))
    .filter(({ team }) => !team.deletedAt)
    .sort((a, b) => Number(b.team.isDefault) - Number(a.team.isDefault))
    .map(({ member, team }) => ({
      id: team.id,
      name: team.name,
      role: member.role,
      isDefault: team.isDefault,
    }));
}

/** The caller's role. Not a member, or the team is deleted -> 404 (never reveal a team). */
export function roleIn(db: Db, teamId: string, userId: string): TeamRole {
  const team = db.teams.find((t) => t.id === teamId && !t.deletedAt);
  const m = team && db.members.find((x) => x.teamId === teamId && x.userId === userId);
  if (!m) throw new ApiError(404, "Team not found");
  return m.role;
}

/** 403 unless the caller's role is one of `roles`. */
export function requireRole(db: Db, teamId: string, userId: string, roles: TeamRole[]): TeamRole {
  const role = roleIn(db, teamId, userId);
  if (!roles.includes(role)) throw new ApiError(403, "Your role in this team cannot do this");
  return role;
}

export const MANAGERS: TeamRole[] = ["OWNER", "ADMIN"];

/** The Task service asks the User service whether the assignee is in the project's team. */
export function validateAssignee(db: Db, teamId: string, assigneeId: string) {
  if (!db.members.some((m) => m.teamId === teamId && m.userId === assigneeId))
    throw new ApiError(400, "Assignee must be a member of this project's team");
}

/** New tasks, and tasks moved to another column without a position, go to the bottom. */
export function bottomPosition(db: Db, projectId: string, status: Task["status"]) {
  const positions = db.tasks
    .filter((t) => t.projectId === projectId && t.status === status)
    .map((t) => t.position);
  return positions.length ? Math.max(...positions) + 1 : 0;
}

export function findTask(db: Db, taskId: string, userId: string): Task {
  const task = db.tasks.find((t) => t.id === taskId);
  if (!task) throw new ApiError(404, "Task not found");
  const project = db.projects.find((p) => p.id === task.projectId)!;
  roleIn(db, project.teamId, userId);
  return task;
}

/** What the Task service asks the Notification service to do on task events. */
export function notifyOnChange(db: Db, actorId: string, before: Task | null, after: Task) {
  const actor = db.users.find((u) => u.id === actorId)!;
  const push = (userId: string, type: string, message: string) =>
    db.notifications.push({ id: id(), userId, type, message, readAt: null, createdAt: now() });

  if (after.assigneeId && after.assigneeId !== before?.assigneeId) {
    push(after.assigneeId, "TASK_ASSIGNED", `${actor.name} assigned you "${after.title}"`);
  }
  if (before && after.status === "DONE" && before.status !== "DONE") {
    const recipients = new Set([after.createdById, after.assigneeId].filter(Boolean) as string[]);
    recipients.forEach((u) => push(u, "TASK_COMPLETED", `"${after.title}" was moved to Done`));
  }
}

/** Wipes the demo data back to the seed. */
export function resetMockData() {
  localStorage.removeItem(KEY);
}

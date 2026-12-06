// Demo backend that runs in the browser (NEXT_PUBLIC_USE_MOCK=true).
// It follows the same contract as the real services (API.md at the repo root) and keeps its data in
// localStorage, so the UI can be built and demoed before the backend is ready.
import type {
  Api,
  AuthResponse,
  Me,
  Notification,
  Project,
  Task,
  TeamMember,
  TeamRole,
  TeamSummary,
  User,
} from "@/lib/types";
import { ApiError } from "./http";
import { getTokens } from "./tokens";

interface Db {
  users: User[];
  teams: { id: string; name: string }[];
  members: { teamId: string; userId: string; role: TeamRole }[];
  projects: Project[];
  tasks: Task[];
  notifications: Notification[];
}

// Bump the version when the seed changes, so browsers with old demo data get the new seed.
const KEY = "taskrail.mockdb.v2";
const OLD_KEYS = ["taskrail.mockdb"];
const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();
const daysFromNow = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();
const delay = () => new Promise((r) => setTimeout(r, 150));

function seed(): Db {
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
    // The demo user (u1) is ADMIN in two teams and MEMBER in one, to show the team switcher.
    teams: [
      { id: "team1", name: "My team" },
      { id: "team2", name: "DevOps Class" },
      { id: "team3", name: "Capstone" },
    ],
    members: [
      { teamId: "team1", userId: "u1", role: "ADMIN" },
      { teamId: "team1", userId: "u2", role: "MEMBER" },
      { teamId: "team1", userId: "u3", role: "MEMBER" },
      { teamId: "team2", userId: "u2", role: "ADMIN" },
      { teamId: "team2", userId: "u1", role: "MEMBER" },
      { teamId: "team2", userId: "u3", role: "MEMBER" },
      { teamId: "team3", userId: "u1", role: "ADMIN" },
      { teamId: "team3", userId: "u3", role: "MEMBER" },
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

function load(): Db {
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
async function tx<T>(fn: (db: Db) => T): Promise<T> {
  await delay();
  const db = load();
  const result = fn(db);
  save(db);
  return structuredClone(result);
}

// Mock tokens are just "mock.<userId>" (the real ones are JWTs).
function currentUserId(db: Db): string {
  const userId = getTokens()?.accessToken.replace(/^mock\./, "");
  if (!userId || !db.users.some((u) => u.id === userId)) throw new ApiError(401, "Unauthorized");
  return userId;
}

function authResponse(user: User): AuthResponse {
  return { accessToken: `mock.${user.id}`, refreshToken: `mock-refresh.${user.id}`, user };
}

function teamsOf(db: Db, userId: string): TeamSummary[] {
  return db.members
    .filter((m) => m.userId === userId)
    .map((m) => ({
      id: m.teamId,
      name: db.teams.find((t) => t.id === m.teamId)!.name,
      role: m.role,
    }));
}

function roleIn(db: Db, teamId: string, userId: string): TeamRole {
  const m = db.members.find((x) => x.teamId === teamId && x.userId === userId);
  if (!m) throw new ApiError(403, "You are not a member of this team");
  return m.role;
}

/** The Task service asks the User service whether the assignee is in the project's team. */
function validateAssignee(db: Db, teamId: string, assigneeId: string) {
  if (!db.members.some((m) => m.teamId === teamId && m.userId === assigneeId))
    throw new ApiError(400, "Assignee must be a member of this project's team");
}

/** New tasks, and tasks moved to another column without a position, go to the bottom. */
function bottomPosition(db: Db, projectId: string, status: Task["status"]) {
  const positions = db.tasks
    .filter((t) => t.projectId === projectId && t.status === status)
    .map((t) => t.position);
  return positions.length ? Math.max(...positions) + 1 : 0;
}

function requireAdmin(db: Db, teamId: string, userId: string) {
  if (roleIn(db, teamId, userId) !== "ADMIN")
    throw new ApiError(403, "Only team admins can do this");
}

function findTask(db: Db, taskId: string, userId: string): Task {
  const task = db.tasks.find((t) => t.id === taskId);
  if (!task) throw new ApiError(404, "Task not found");
  const project = db.projects.find((p) => p.id === task.projectId)!;
  roleIn(db, project.teamId, userId);
  return task;
}

/** What the Task service asks the Notification service to do on task events. */
function notifyOnChange(db: Db, actorId: string, before: Task | null, after: Task) {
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

export const mockApi: Api = {
  register: ({ name, email }) =>
    tx((db) => {
      if (db.users.some((u) => u.email === email.toLowerCase()))
        throw new ApiError(409, "An account with this email already exists");
      const user: User = { id: id(), name, email: email.toLowerCase() };
      const teamId = id();
      db.users.push(user);
      // Every new user gets their own team, so they can start a project straight away.
      db.teams.push({ id: teamId, name: `${name.split(" ")[0]}'s team` });
      db.members.push({ teamId, userId: user.id, role: "ADMIN" });
      return authResponse(user);
    }),

  login: ({ email, password }) =>
    tx((db) => {
      const user = db.users.find((u) => u.email === email.toLowerCase());
      // Demo mode: any password of 8+ characters is accepted.
      if (!user || password.length < 8) throw new ApiError(401, "Invalid email or password");
      return authResponse(user);
    }),

  me: () =>
    tx((db): Me => {
      const userId = currentUserId(db);
      const user = db.users.find((u) => u.id === userId)!;
      return { ...user, teams: teamsOf(db, userId) };
    }),

  teams: () => tx((db) => teamsOf(db, currentUserId(db))),

  createTeam: ({ name }) =>
    tx((db): TeamSummary => {
      const userId = currentUserId(db);
      const team = { id: id(), name };
      db.teams.push(team);
      db.members.push({ teamId: team.id, userId, role: "ADMIN" }); // the creator is the admin
      return { ...team, role: "ADMIN" };
    }),

  teamMembers: (teamId) =>
    tx((db): TeamMember[] => {
      roleIn(db, teamId, currentUserId(db));
      return db.members
        .filter((m) => m.teamId === teamId)
        .map((m) => ({ ...db.users.find((u) => u.id === m.userId)!, role: m.role }));
    }),

  addTeamMember: (teamId, { email, role }) =>
    tx((db): TeamMember => {
      requireAdmin(db, teamId, currentUserId(db));
      const user = db.users.find((u) => u.email === email.toLowerCase());
      if (!user) throw new ApiError(404, "No user with that email. Ask them to register first.");
      if (db.members.some((m) => m.teamId === teamId && m.userId === user.id))
        throw new ApiError(409, "Already a member of this team");
      db.members.push({ teamId, userId: user.id, role });
      return { ...user, role };
    }),

  removeTeamMember: (teamId, userId) =>
    tx((db) => {
      const me = currentUserId(db);
      requireAdmin(db, teamId, me);
      if (userId === me) throw new ApiError(400, "You cannot remove yourself");
      db.members = db.members.filter((m) => !(m.teamId === teamId && m.userId === userId));
    }),

  projects: (teamId) =>
    tx((db) => {
      roleIn(db, teamId, currentUserId(db)); // 403 unless the caller is in the team
      return db.projects.filter((p) => p.teamId === teamId);
    }),

  createProject: ({ name, teamId }) =>
    tx((db) => {
      roleIn(db, teamId, currentUserId(db));
      const project: Project = { id: id(), name, teamId, createdAt: now() };
      db.projects.push(project);
      return project;
    }),

  deleteProject: (projectId) =>
    tx((db) => {
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new ApiError(404, "Project not found");
      requireAdmin(db, project.teamId, currentUserId(db));
      db.projects = db.projects.filter((p) => p.id !== projectId);
      db.tasks = db.tasks.filter((t) => t.projectId !== projectId);
    }),

  tasks: (projectId) =>
    tx((db) => {
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new ApiError(404, "Project not found");
      roleIn(db, project.teamId, currentUserId(db));
      return db.tasks.filter((t) => t.projectId === projectId);
    }),

  createTask: (projectId, input) =>
    tx((db) => {
      const userId = currentUserId(db);
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new ApiError(404, "Project not found");
      roleIn(db, project.teamId, userId);
      if (input.assigneeId) validateAssignee(db, project.teamId, input.assigneeId);
      const task: Task = {
        id: id(),
        title: input.title,
        description: input.description ?? null,
        status: input.status ?? "TODO",
        priority: input.priority ?? "MEDIUM",
        position: input.position ?? bottomPosition(db, projectId, input.status ?? "TODO"),
        dueDate: input.dueDate ?? null,
        assigneeId: input.assigneeId ?? null,
        createdById: userId,
        projectId,
        createdAt: now(),
        updatedAt: now(),
      };
      db.tasks.push(task);
      notifyOnChange(db, userId, null, task);
      return task;
    }),

  updateTask: (taskId, input) =>
    tx((db) => {
      const userId = currentUserId(db);
      const task = findTask(db, taskId, userId);
      const before = { ...task };
      if (input.assigneeId) {
        const project = db.projects.find((p) => p.id === task.projectId)!;
        validateAssignee(db, project.teamId, input.assigneeId);
      }
      const movedColumn = input.status && input.status !== task.status;
      const position =
        input.position ??
        (movedColumn ? bottomPosition(db, task.projectId, input.status!) : task.position);
      Object.assign(task, input, { position, updatedAt: now() });
      notifyOnChange(db, userId, before, task);
      return task;
    }),

  deleteTask: (taskId) =>
    tx((db) => {
      findTask(db, taskId, currentUserId(db));
      db.tasks = db.tasks.filter((t) => t.id !== taskId);
    }),

  notifications: () =>
    tx((db) => {
      const userId = currentUserId(db);
      return db.notifications
        .filter((n) => n.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }),

  markNotificationRead: (notificationId) =>
    tx((db) => {
      const userId = currentUserId(db);
      const n = db.notifications.find((x) => x.id === notificationId && x.userId === userId);
      if (!n) throw new ApiError(404, "Notification not found");
      n.readAt ??= now();
      return n;
    }),

  markAllNotificationsRead: () =>
    tx((db) => {
      const userId = currentUserId(db);
      db.notifications.forEach((n) => {
        if (n.userId === userId) n.readAt ??= now();
      });
    }),

  deleteNotification: (notificationId) =>
    tx((db) => {
      const userId = currentUserId(db);
      if (!db.notifications.some((n) => n.id === notificationId && n.userId === userId))
        throw new ApiError(404, "Notification not found");
      db.notifications = db.notifications.filter((n) => n.id !== notificationId);
    }),

  clearNotifications: () =>
    tx((db) => {
      const userId = currentUserId(db);
      db.notifications = db.notifications.filter((n) => n.userId !== userId);
    }),
};

/** Wipes the demo data back to the seed. */
export function resetMockData() {
  localStorage.removeItem(KEY);
}

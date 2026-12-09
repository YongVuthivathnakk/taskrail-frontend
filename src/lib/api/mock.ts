// Demo backend that runs in the browser (NEXT_PUBLIC_USE_MOCK=true).
// It follows the same contract as the real services (API.md at the repo root) and keeps its data in
// localStorage, so the UI can be built and demoed before the backend is ready.
// Shared state and rules: mock-db.ts. Team endpoints: mock-teams.ts.
import type { Api, AuthResponse, Me, Project, Task, User } from "@/lib/types";
import { ApiError } from "./http";
import {
  bottomPosition,
  currentUserId,
  findTask,
  id,
  MANAGERS,
  notifyOnChange,
  now,
  requireRole,
  roleIn,
  teamsOf,
  tx,
  validateAssignee,
} from "./mock-db";
import { mockTeamsApi } from "./mock-teams";
import { clearAccessToken, getAccessToken } from "./tokens";

function authResponse(user: User): AuthResponse {
  return { accessToken: `mock.${user.id}`, user };
}

/** Demo mode sends no email: the verification code is always this one. */
export const MOCK_CODE = "123456";

export const mockApi: Api = {
  register: ({ name, email }) =>
    tx((db) => {
      if (db.users.some((u) => u.email === email.toLowerCase()))
        throw new ApiError(409, "An account with this email already exists");
      const user: User = { id: id(), name, email: email.toLowerCase() };
      const teamId = id();
      db.users.push(user);
      // Every new user gets a default "My team" they own (it cannot be deleted).
      db.teams.push({ id: teamId, name: "My team", isDefault: true, deletedAt: null });
      db.members.push({ teamId, userId: user.id, role: "OWNER" });
      return { email: user.email, verificationRequired: true as const };
    }),

  verifyEmail: ({ email, code }) =>
    tx((db) => {
      const user = db.users.find((u) => u.email === email.toLowerCase());
      if (!user || code !== MOCK_CODE) throw new ApiError(400, "Invalid code");
      return authResponse(user);
    }),

  resendCode: () => Promise.resolve(),

  login: ({ email, password }) =>
    tx((db) => {
      const user = db.users.find((u) => u.email === email.toLowerCase());
      // Demo mode: any password of 8+ characters is accepted.
      if (!user || password.length < 8) throw new ApiError(401, "Invalid email or password");
      return authResponse(user);
    }),

  // No server cookie in demo mode: the fake token in localStorage is the session.
  restoreSession: () => Promise.resolve(getAccessToken() !== null),
  logout: () => {
    clearAccessToken();
    return Promise.resolve();
  },

  me: () =>
    tx((db): Me => {
      const userId = currentUserId(db);
      const user = db.users.find((u) => u.id === userId)!;
      return { ...user, teams: teamsOf(db, userId) };
    }),

  ...mockTeamsApi,

  projects: (teamId) =>
    tx((db) => {
      roleIn(db, teamId, currentUserId(db)); // 404 unless the caller is in the team
      return db.projects.filter((p) => p.teamId === teamId);
    }),

  createProject: ({ name, teamId }) =>
    tx((db) => {
      requireRole(db, teamId, currentUserId(db), MANAGERS);
      const project: Project = { id: id(), name, teamId, createdAt: now() };
      db.projects.push(project);
      return project;
    }),

  deleteProject: (projectId) =>
    tx((db) => {
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new ApiError(404, "Project not found");
      requireRole(db, project.teamId, currentUserId(db), MANAGERS);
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

export { resetMockData } from "./mock-db";

// Real API: talks to the Caddy gateway, which routes /api/* to the three services.
import type { Api, AuthTokens } from "@/lib/types";
import { clearTokens, getTokens, setTokens } from "./tokens";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Swaps the refresh token for a new pair. Returns false if the session is over. */
async function refresh(): Promise<boolean> {
  const tokens = getTokens();
  if (!tokens) return false;
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: tokens.refreshToken }),
  });
  if (!res.ok) return false;
  setTokens((await res.json()) as AuthTokens);
  return true;
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const tokens = getTokens();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(tokens ? { Authorization: `Bearer ${tokens.accessToken}` } : {}),
      ...init.headers,
    },
  });

  // Access token expired (15 min): refresh once and retry.
  if (res.status === 401 && retry && tokens && (await refresh())) {
    return request<T>(path, init, false);
  }
  if (res.status === 401 && tokens) {
    clearTokens();
    // Session is over: a full reload to /login also wipes all cached data. Outside React, so no router.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/login";
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    // NestJS errors look like { statusCode, message: string | string[] }
    const message = Array.isArray(body?.message) ? body.message.join(", ") : body?.message;
    throw new ApiError(res.status, message ?? `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const httpApi: Api = {
  register: (input) => request("/auth/register", json("POST", input)),
  login: (input) => request("/auth/login", json("POST", input)),
  me: () => request("/users/me"),

  teams: () => request("/teams"),
  createTeam: (input) => request("/teams", json("POST", input)),
  renameTeam: (teamId, input) => request(`/teams/${teamId}`, json("PATCH", input)),
  transferOwnership: (teamId, input) => request(`/teams/${teamId}/transfer`, json("POST", input)),
  deleteTeam: (teamId, input) => request(`/teams/${teamId}`, json("DELETE", input)),

  teamMembers: (teamId) => request(`/teams/${teamId}/members`),
  addTeamMember: (teamId, input) => request(`/teams/${teamId}/members`, json("POST", input)),
  changeMemberRole: (teamId, userId, input) =>
    request(`/teams/${teamId}/members/${userId}`, json("PATCH", input)),
  removeTeamMember: (teamId, userId) =>
    request(`/teams/${teamId}/members/${userId}`, json("DELETE")),

  projects: (teamId) => request(`/projects?teamId=${encodeURIComponent(teamId)}`),
  createProject: (input) => request("/projects", json("POST", input)),
  deleteProject: (id) => request(`/projects/${id}`, json("DELETE")),

  tasks: (projectId) => request(`/tasks?projectId=${encodeURIComponent(projectId)}`),
  createTask: (projectId, input) => request("/tasks", json("POST", { ...input, projectId })),
  updateTask: (id, input) => request(`/tasks/${id}`, json("PATCH", input)),
  deleteTask: (id) => request(`/tasks/${id}`, json("DELETE")),

  notifications: () => request("/notifications"),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, json("PATCH")),
  markAllNotificationsRead: () => request("/notifications/read-all", json("POST")),
  deleteNotification: (id) => request(`/notifications/${id}`, json("DELETE")),
  clearNotifications: () => request("/notifications", json("DELETE")),
};

// Real API: talks to the Caddy gateway, which routes /api/* to the three services.
// Auth: the access token (memory) goes in the Authorization header; the refresh token is an
// httpOnly cookie the browser sends to /api/auth/* only (see tokens.ts).
import type { Api } from "@/lib/types";
import { clearAccessToken, getAccessToken, setAccessToken } from "./tokens";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Only the auth routes use the refresh cookie, so only they send/receive cookies cross-origin. */
const isAuthPath = (path: string) => path.startsWith("/auth/");

let refreshing: Promise<boolean> | null = null;

/**
 * Gets a new access token with the refresh cookie (POST /auth/refresh). False when the session is
 * over. Calls made at the same time share one request.
 */
function refresh(): Promise<boolean> {
  refreshing ??= (async () => {
    try {
      const res = await fetch(`${BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        clearAccessToken();
        return false;
      }
      setAccessToken(((await res.json()) as { accessToken: string }).accessToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const accessToken = getAccessToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    credentials: isAuthPath(path) ? "include" : "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...init.headers,
    },
  });

  // Access token expired (15 min) or lost on reload: refresh once with the cookie and retry.
  if (res.status === 401 && !isAuthPath(path) && retry && (await refresh())) {
    return request<T>(path, init, false);
  }
  if (res.status === 401 && !isAuthPath(path)) {
    clearAccessToken();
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
  verifyEmail: (input) => request("/auth/verify-email", json("POST", input)),
  resendCode: (input) => request("/auth/resend-code", json("POST", input)),
  restoreSession: () => (getAccessToken() ? Promise.resolve(true) : refresh()),
  logout: async () => {
    // Clears the httpOnly cookie on the server; sign out locally even if that call fails.
    await request("/auth/logout", json("POST")).catch(() => undefined);
    clearAccessToken();
  },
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

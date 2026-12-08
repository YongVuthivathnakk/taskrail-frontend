// Where the session lives in the browser:
// - Refresh token (7 days): an httpOnly cookie set by the User service. Page JavaScript cannot read
//   it, so an XSS bug cannot steal it; the browser sends it to /api/auth/* only.
// - Access token (15 min): this module's memory, sent as "Authorization: Bearer". Gone on reload;
//   RequireAuth then gets a new one from the cookie (POST /api/auth/refresh).
// Mock mode has no server cookie, so its fake token is kept in localStorage instead.
const MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";
const MOCK_KEY = "taskrail.mock.token";
const LEGACY_KEY = "taskrail.tokens"; // old localStorage storage, removed on sight

let accessToken: string | null = null;

export function getAccessToken(): string | null {
  if (MOCK) return typeof window === "undefined" ? null : localStorage.getItem(MOCK_KEY);
  return accessToken;
}

export function setAccessToken(token: string) {
  if (MOCK) localStorage.setItem(MOCK_KEY, token);
  else accessToken = token;
}

export function clearAccessToken() {
  accessToken = null;
  if (typeof window === "undefined") return;
  localStorage.removeItem(MOCK_KEY);
  localStorage.removeItem(LEGACY_KEY);
}

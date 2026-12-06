// JWTs live in localStorage: simple and easy to explain for a course project.
// (A production app would prefer httpOnly cookies set by the backend.)
import type { AuthTokens } from "@/lib/types";

const KEY = "taskrail.tokens";

export function getTokens(): AuthTokens | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuthTokens) : null;
  } catch {
    return null;
  }
}

export function setTokens(tokens: AuthTokens) {
  localStorage.setItem(KEY, JSON.stringify(tokens));
}

export function clearTokens() {
  localStorage.removeItem(KEY);
}

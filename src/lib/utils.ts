export { cn } from "cn";

/** "Sokha Chan" -> "SC" */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

// Due dates are calendar days stored as midnight UTC ("2026-12-10T00:00:00.000Z"),
// so they read the same in every timezone.

/** ISO date-time -> "Dec 10" */
export function formatDue(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** ISO date-time -> "2026-12-10" for <input type="date"> */
export const toDateInput = (iso: string | null) => (iso ? iso.slice(0, 10) : "");

/** "2026-12-10" -> ISO date-time, or null when empty */
export const fromDateInput = (value: string) => (value ? `${value}T00:00:00.000Z` : null);

export function isOverdue(iso: string | null) {
  if (!iso) return false;
  const today = new Date();
  const local = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  return iso.slice(0, 10) < local;
}

/** ISO date-time -> "5m ago", "3h ago", "2d ago" */
export function timeAgo(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/** Projects have no colour in the database; give each a stable dot colour by position. */
const PROJECT_DOTS = ["bg-project-blue", "bg-project-purple", "bg-project-amber"];
export const projectDot = (index: number) => PROJECT_DOTS[index % PROJECT_DOTS.length];

// The active team lives in the URL (/t/<teamId>/<page>). localStorage only remembers the last one,
// so "/" can send the user back to it.

const KEY = "taskrail.activeTeam";

export type TeamPage = "board" | "list" | "projects" | "notifications" | "settings";

export const teamHref = (teamId: string, page: TeamPage = "board") => `/t/${teamId}/${page}`;

const PAGES: readonly TeamPage[] = ["board", "list", "projects", "notifications", "settings"];

/** "/t/abc/list" -> "list". null for an unknown page (the team's 404). */
export function currentTeamPage(pathname: string): TeamPage | null {
  const page = pathname.split("/")[3] ?? "board"; // "/t/abc" redirects to the board
  return PAGES.find((p) => p === page) ?? null;
}

export function getSavedTeamId(): string | null {
  return typeof window === "undefined" ? null : localStorage.getItem(KEY);
}

export function saveTeamId(teamId: string) {
  localStorage.setItem(KEY, teamId);
}

// Teams the user is leaving on purpose (delete, leave), so TeamProvider skips its
// "you no longer have access" toast when the team drops out of the list.
const expectedExits = new Set<string>();

export function expectTeamExit(teamId: string) {
  expectedExits.add(teamId);
}

/** True (once) if the exit from this team was expected. */
export function consumeExpectedExit(teamId: string): boolean {
  return expectedExits.delete(teamId);
}

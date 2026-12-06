// The active team lives in the URL (/t/<teamId>/<page>). localStorage only remembers the last one,
// so "/" can send the user back to it.

const KEY = "taskrail.activeTeam";

export type TeamPage = "board" | "list" | "notifications" | "team";

export const teamHref = (teamId: string, page: TeamPage = "board") => `/t/${teamId}/${page}`;

const PAGES: readonly TeamPage[] = ["board", "list", "notifications", "team"];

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

import { notFound } from "next/navigation";

/**
 * Any unknown page under a team (/t/<teamId>/whatever) lands here and shows the team's
 * not-found.tsx inside the app shell, instead of a full-page 404 without the sidebar.
 */
export default function UnknownTeamPage() {
  notFound();
}

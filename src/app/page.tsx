import { RequireAuth } from "@/components/require-auth";
import { TeamRedirect } from "@/components/team-redirect";

/** "/" sends the user to their last used team, or their first team. */
export default function HomePage() {
  return (
    <RequireAuth>
      <TeamRedirect />
    </RequireAuth>
  );
}

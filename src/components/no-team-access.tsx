import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { teamHref } from "@/lib/active-team";
import type { TeamSummary } from "@/lib/types";

/** Shown when the teamId in the URL is not one of the user's teams. */
export function NoTeamAccess({ firstTeam }: { firstTeam: TeamSummary | undefined }) {
  return (
    <div className="m-auto flex max-w-md flex-col items-center gap-3 rounded-card border bg-card p-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
        <ShieldAlert aria-hidden className="size-5" strokeWidth={1.8} />
      </span>
      <h1 className="text-base font-semibold">You don&apos;t have access to this team</h1>
      <p className="text-muted-foreground">
        The team doesn&apos;t exist, or you are not a member. Ask a team admin to add you.
      </p>
      <Button asChild>
        <Link href={firstTeam ? teamHref(firstTeam.id) : "/"}>
          {firstTeam ? `Go to ${firstTeam.name}` : "Go home"}
        </Link>
      </Button>
    </div>
  );
}

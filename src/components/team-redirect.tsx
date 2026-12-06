"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";
import { CreateTeamDialog } from "@/components/create-team-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getSavedTeamId, teamHref } from "@/lib/active-team";
import { useTeams } from "@/lib/team-queries";

/** Picks the team to open: the last used one if the user is still in it, else the first. */
export function TeamRedirect() {
  const router = useRouter();
  const { data: teams, isError, refetch } = useTeams();
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (!teams?.length) return;
    const saved = getSavedTeamId();
    const target = teams.find((t) => t.id === saved) ?? teams[0];
    router.replace(teamHref(target.id));
  }, [teams, router]);

  if (isError) {
    return (
      <div className="m-auto flex flex-col items-center gap-3 p-6 text-center">
        <p className="text-muted-foreground">Could not load your teams.</p>
        <Button variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (teams?.length === 0) {
    return (
      <div className="m-auto flex max-w-md flex-col items-center gap-3 rounded-card border bg-card p-10 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
          <Users aria-hidden className="size-5" strokeWidth={1.8} />
        </span>
        <h1 className="text-base font-semibold">You are not in a team yet</h1>
        <p className="text-muted-foreground">
          Create a team, or ask a team admin to add you by email.
        </p>
        <Button onClick={() => setCreateOpen(true)}>Create team</Button>
        <CreateTeamDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          onCreated={(team) => router.replace(teamHref(team.id))}
        />
      </div>
    );
  }

  return <Skeleton className="m-6 flex-1 rounded-card" />;
}

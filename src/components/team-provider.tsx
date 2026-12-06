"use client";

// Which team is active. The source of truth is the URL (/t/<teamId>/...), so a refresh or a shared
// link keeps the team. Children only render once the team is known and the user is in it.
import { createContext, useContext, useEffect } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { NoTeamAccess } from "@/components/no-team-access";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { currentTeamPage, saveTeamId, teamHref } from "@/lib/active-team";
import { useTeams } from "@/lib/queries";
import type { TeamRole, TeamSummary } from "@/lib/types";

interface TeamContextValue {
  teams: TeamSummary[];
  activeTeam: TeamSummary;
  /** The user's role in the active team. A UI hint only: the services enforce it. */
  role: TeamRole;
  switchTeam: (teamId: string) => void;
}

const TeamContext = createContext<TeamContextValue | null>(null);

export function TeamProvider({ children }: { children: React.ReactNode }) {
  const { teamId } = useParams<{ teamId: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const { data: teams, isPending, isError, refetch } = useTeams();
  const activeTeam = teams?.find((t) => t.id === teamId);

  // Remember the last team the user opened, however they got there (switcher, link, refresh).
  useEffect(() => {
    if (activeTeam) saveTeamId(activeTeam.id);
  }, [activeTeam]);

  if (isPending) return <Skeleton className="m-6 flex-1 rounded-card" />;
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
  if (!activeTeam) return <NoTeamAccess firstTeam={teams[0]} />;

  function switchTeam(id: string) {
    saveTeamId(id);
    // Stay on the same page (board, list, ...) under the new team.
    router.push(teamHref(id, currentTeamPage(pathname) ?? "board"));
  }

  return (
    <TeamContext.Provider value={{ teams, activeTeam, role: activeTeam.role, switchTeam }}>
      {children}
    </TeamContext.Provider>
  );
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) throw new Error("useTeam must be used inside TeamProvider");
  return ctx;
}

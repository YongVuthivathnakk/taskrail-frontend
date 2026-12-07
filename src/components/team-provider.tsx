"use client";

// Which team is active. The source of truth is the URL (/t/<teamId>/...), so a refresh or a shared
// link keeps the team. Children only render once the team is known and the user is in it.
import { createContext, useContext, useEffect, useRef } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { NoTeamAccess } from "@/components/no-team-access";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  consumeExpectedExit,
  currentTeamPage,
  expectTeamExit,
  saveTeamId,
  teamHref,
} from "@/lib/active-team";
import { useTeams } from "@/lib/team-queries";
import type { TeamRole, TeamSummary } from "@/lib/types";

interface TeamContextValue {
  teams: TeamSummary[];
  activeTeam: TeamSummary;
  /** The user's role in the active team. A UI hint only: the services enforce it. */
  role: TeamRole;
  switchTeam: (teamId: string) => void;
  /** After deleting or leaving the active team: go to the next team (or "/"). */
  exitActiveTeam: () => void;
}

const TeamContext = createContext<TeamContextValue | null>(null);

export function TeamProvider({ children }: { children: React.ReactNode }) {
  const { teamId } = useParams<{ teamId: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const { data: teams, isPending, isError, refetch } = useTeams();
  const activeTeam = teams?.find((t) => t.id === teamId);
  const lastSeen = useRef<TeamSummary | null>(null);

  useEffect(() => {
    // Remember the last team the user opened, however they got there (switcher, link, refresh).
    if (activeTeam) {
      saveTeamId(activeTeam.id);
      lastSeen.current = activeTeam;
      return;
    }
    // The team we were showing has gone from the list (deleted, or we were removed):
    // fall back to the next team instead of showing "no access".
    const gone = lastSeen.current;
    if (!teams || gone?.id !== teamId) return;
    lastSeen.current = null;
    if (!consumeExpectedExit(gone.id)) toast.info(`You no longer have access to "${gone.name}"`);
    router.replace(teams[0] ? teamHref(teams[0].id) : "/");
  }, [activeTeam, teams, teamId, router]);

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

  function exitActiveTeam() {
    const current = activeTeam!.id;
    expectTeamExit(current);
    const next = teams!.find((t) => t.id !== current);
    router.replace(next ? teamHref(next.id) : "/");
  }

  return (
    <TeamContext.Provider
      value={{ teams, activeTeam, role: activeTeam.role, switchTeam, exitActiveTeam }}
    >
      {children}
    </TeamContext.Provider>
  );
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) throw new Error("useTeam must be used inside TeamProvider");
  return ctx;
}

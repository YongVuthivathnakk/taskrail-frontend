"use client";

// TanStack Query hooks for teams and members. Every key that holds team data includes the teamId,
// so switching teams loads that team's data. Failed mutations get an error toast from the
// MutationCache in components/providers.tsx.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { keys } from "@/lib/queries";
import type { AssignableRole, TeamMember, TeamSummary } from "@/lib/types";

// ---- Queries ----

/** Teams the user is in, with their role in each. Changes rarely, so cache it for a minute. */
export const useTeams = () =>
  useQuery({ queryKey: keys.teams, queryFn: api.teams, staleTime: 60_000 });

export const useTeamMembers = (teamId: string | undefined) =>
  useQuery({
    queryKey: keys.members(teamId ?? ""),
    queryFn: () => api.teamMembers(teamId!),
    enabled: !!teamId,
  });

// ---- Team ----

export function useCreateTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createTeam,
    onSuccess: (team) => {
      toast.success(`Team "${team.name}" created`);
      // Add it to the cache straight away, so opening /t/<new id> does not flash "no access".
      qc.setQueryData<TeamSummary[]>(keys.teams, (teams) => [...(teams ?? []), team]);
      qc.invalidateQueries({ queryKey: keys.teams });
      qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

export function useRenameTeam(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => api.renameTeam(teamId, { name }),
    onSuccess: (team) => {
      toast.success(`Team renamed to "${team.name}"`);
      qc.setQueryData<TeamSummary[]>(keys.teams, (teams) =>
        teams?.map((t) => (t.id === team.id ? { ...t, name: team.name } : t)),
      );
      qc.invalidateQueries({ queryKey: keys.teams });
    },
  });
}

export function useTransferOwnership(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (newOwner: TeamMember) =>
      api.transferOwnership(teamId, { newOwnerId: newOwner.id }),
    onSuccess: (_data, newOwner) => {
      toast.success(`${newOwner.name} is now the owner. You are an admin.`);
      qc.invalidateQueries({ queryKey: keys.teams });
      qc.invalidateQueries({ queryKey: keys.members(teamId) });
    },
  });
}

/** The caller then leaves the page (TeamProvider.exitActiveTeam) before the team list refetches. */
export function useDeleteTeam(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (confirmName: string) => api.deleteTeam(teamId, { confirmName }),
    onSuccess: (_data, name) => {
      toast.success(`Team "${name}" deleted`);
      qc.invalidateQueries({ queryKey: keys.teams });
      qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

// ---- Members ----

export function useAddMember(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { email: string; role: AssignableRole }) =>
      api.addTeamMember(teamId, input),
    onSuccess: (member) => {
      toast.success(`${member.name} added to the team`);
      qc.invalidateQueries({ queryKey: keys.members(teamId) });
    },
  });
}

export function useChangeRole(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: AssignableRole }) =>
      api.changeMemberRole(teamId, userId, { role }),
    onSuccess: (member) => {
      toast.success(`${member.name} is now ${member.role === "ADMIN" ? "an admin" : "a member"}`);
      qc.invalidateQueries({ queryKey: keys.members(teamId) });
    },
  });
}

export function useRemoveMember(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => api.removeTeamMember(teamId, userId),
    onSuccess: (_data, userId) => {
      const name = qc
        .getQueryData<TeamMember[]>(keys.members(teamId))
        ?.find((m) => m.id === userId)?.name;
      toast.success(name ? `${name} removed from the team` : "Member removed");
      qc.invalidateQueries({ queryKey: keys.members(teamId) });
    },
  });
}

/** Leave the team (DELETE members/<me>). The OWNER cannot: the server answers 403.
 * Like useDeleteTeam, the caller moves to another team (exitActiveTeam). */
export function useLeaveTeam(teamId: string, myId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.removeTeamMember(teamId, myId),
    onSuccess: () => {
      toast.success("You left the team");
      qc.invalidateQueries({ queryKey: keys.teams });
      qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

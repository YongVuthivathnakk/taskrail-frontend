"use client";

// TanStack Query hooks: the only place components get server data from.
// Mutations show a success toast here; failures get an error toast from the
// MutationCache in components/providers.tsx.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { COLUMNS } from "@/lib/columns";
import type {
  Notification,
  Project,
  Task,
  TaskInput,
  TeamMember,
  TeamRole,
  TeamSummary,
} from "@/lib/types";

const statusTitle = (status: Task["status"]) => COLUMNS.find((c) => c.status === status)?.title;

export const keys = {
  me: ["me"] as const,
  teams: ["teams"] as const,
  members: (teamId: string) => ["members", teamId] as const,
  allProjects: ["projects"] as const,
  // teamId in the key: switching teams loads that team's projects
  projects: (teamId: string) => ["projects", teamId] as const,
  tasks: (projectId: string) => ["tasks", projectId] as const,
  notifications: ["notifications"] as const,
};

// ---- Queries ----

export const useMe = () => useQuery({ queryKey: keys.me, queryFn: api.me });

/** Teams the user is in, with their role in each. Changes rarely, so cache it for a minute. */
export const useTeams = () =>
  useQuery({ queryKey: keys.teams, queryFn: api.teams, staleTime: 60_000 });

export const useProjects = (teamId: string) =>
  useQuery({ queryKey: keys.projects(teamId), queryFn: () => api.projects(teamId) });

export const useTeamMembers = (teamId: string | undefined) =>
  useQuery({
    queryKey: keys.members(teamId ?? ""),
    queryFn: () => api.teamMembers(teamId!),
    enabled: !!teamId,
  });

export const useTasks = (projectId: string | undefined) =>
  useQuery({
    queryKey: keys.tasks(projectId ?? ""),
    queryFn: () => api.tasks(projectId!),
    enabled: !!projectId,
  });

export const useNotifications = () =>
  useQuery({
    queryKey: keys.notifications,
    queryFn: api.notifications,
    refetchInterval: 15_000, // simple polling for new notifications
  });

// ---- Task mutations ----

export function useCreateTask(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskInput) => api.createTask(projectId, input),
    onSuccess: (task) => {
      toast.success(`Task "${task.title}" created`);
      qc.invalidateQueries({ queryKey: keys.tasks(projectId) });
      qc.invalidateQueries({ queryKey: keys.notifications });
    },
  });
}

/** Optimistic: the board updates immediately and rolls back if the Task service says no. */
export function useUpdateTask(projectId: string) {
  const qc = useQueryClient();
  const key = keys.tasks(projectId);
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<TaskInput> }) =>
      api.updateTask(id, input),
    onMutate: async ({ id, input }) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<Task[]>(key);
      qc.setQueryData<Task[]>(key, (tasks) =>
        tasks?.map((t) => (t.id === id ? { ...t, ...input } : t)),
      );
      return { previous };
    },
    onSuccess: (task, { input }, context) => {
      const before = context?.previous?.find((t) => t.id === task.id);
      // Drag and drop sends only { status, position }; the dialog sends the whole form.
      const fromBoard = Object.keys(input).every((k) => k === "status" || k === "position");
      if (!fromBoard) toast.success(`Task "${task.title}" updated`);
      else if (before && before.status !== task.status)
        toast.success(`Moved "${task.title}" to ${statusTitle(task.status)}`);
      // Reordering inside a column is silent: the card moving is feedback enough.
    },
    onError: (_err, _vars, context) => qc.setQueryData(key, context?.previous),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: key });
      qc.invalidateQueries({ queryKey: keys.notifications });
    },
  });
}

export function useDeleteTask(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteTask(id),
    onSuccess: (_data, id) => {
      const title = qc.getQueryData<Task[]>(keys.tasks(projectId))?.find((t) => t.id === id)?.title;
      toast.success(title ? `Task "${title}" deleted` : "Task deleted");
      qc.invalidateQueries({ queryKey: keys.tasks(projectId) });
    },
  });
}

// ---- Project mutations ----

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createProject,
    onSuccess: (project) => {
      toast.success(`Project "${project.name}" created`);
      qc.invalidateQueries({ queryKey: keys.projects(project.teamId) });
    },
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.deleteProject,
    onSuccess: (_data, id) => {
      const name = qc
        .getQueriesData<Project[]>({ queryKey: keys.allProjects })
        .flatMap(([, list]) => list ?? [])
        .find((p) => p.id === id)?.name;
      toast.success(name ? `Project "${name}" deleted` : "Project deleted");
      qc.invalidateQueries({ queryKey: keys.allProjects });
    },
  });
}

// ---- Team mutations ----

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

export function useAddMember(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { email: string; role: TeamRole }) => api.addTeamMember(teamId, input),
    onSuccess: (member) => {
      toast.success(`${member.name} added to the team`);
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

// ---- Notification mutations ----

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.markNotificationRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.notifications }),
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.markAllNotificationsRead,
    onSuccess: () => {
      toast.success("All notifications marked as read");
      qc.invalidateQueries({ queryKey: keys.notifications });
    },
  });
}

/** Deletes one notification. Optimistic: it disappears at once, comes back on error. */
export function useDeleteNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.deleteNotification,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: keys.notifications });
      const previous = qc.getQueryData<Notification[]>(keys.notifications);
      qc.setQueryData<Notification[]>(keys.notifications, (list) =>
        list?.filter((n) => n.id !== id),
      );
      return { previous };
    },
    onSuccess: () => toast.success("Notification deleted"),
    onError: (_err, _vars, context) => qc.setQueryData(keys.notifications, context?.previous),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.notifications }),
  });
}

/** Deletes all of the user's notifications. Optimistic: the list empties at once. */
export function useClearNotifications() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.clearNotifications,
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: keys.notifications });
      const previous = qc.getQueryData<Notification[]>(keys.notifications);
      qc.setQueryData<Notification[]>(keys.notifications, []);
      return { previous };
    },
    onSuccess: () => toast.success("All notifications cleared"),
    onError: (_err, _vars, context) => qc.setQueryData(keys.notifications, context?.previous),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.notifications }),
  });
}

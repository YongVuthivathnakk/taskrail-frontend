"use client";

import { useWorkspace } from "@/components/workspace";
import { useTasks } from "@/lib/queries";
import { useTeamMembers } from "@/lib/team-queries";

/** Tasks of the open project (filtered by the header search) plus its team members. */
export function useProjectData() {
  const { activeProject, search } = useWorkspace();
  const tasksQuery = useTasks(activeProject?.id);
  const { data: members = [] } = useTeamMembers(activeProject?.teamId);

  const query = search.trim().toLowerCase();
  const tasks = (tasksQuery.data ?? []).filter(
    (t) =>
      !query ||
      t.title.toLowerCase().includes(query) ||
      t.description?.toLowerCase().includes(query),
  );

  // Tasks store only assigneeId (owned by the User service); look the name up here.
  const memberName = (userId: string | null) =>
    userId ? (members.find((m) => m.id === userId)?.name ?? "Unknown user") : null;

  return { project: activeProject, tasks, members, memberName, isPending: tasksQuery.isPending };
}

"use client";

import { AssigneeChip } from "@/components/assignee-chip";
import { NoProject } from "@/components/no-project";
import { PriorityBadge } from "@/components/priority-badge";
import { useProjectData } from "@/components/use-project-data";
import { useWorkspace } from "@/components/workspace";
import { Skeleton } from "@/components/ui/skeleton";
import { COLUMNS } from "@/lib/columns";
import { cn, formatDue, isOverdue } from "@/lib/utils";

const statusOrder = Object.fromEntries(COLUMNS.map((c, i) => [c.status, i]));

export default function ListPage() {
  const { projectsLoading, setTaskDialog } = useWorkspace();
  const { project, tasks, memberName, isPending } = useProjectData();

  if (!projectsLoading && !project) return <NoProject />;
  if (projectsLoading || isPending) return <Skeleton className="h-64 w-full rounded-card" />;

  // Group by status, then soonest due date first
  const sorted = [...tasks].sort(
    (a, b) =>
      statusOrder[a.status] - statusOrder[b.status] ||
      (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"),
  );

  return (
    // Wide table scrolls in its own box on phones
    <div className="overflow-x-auto rounded-card border bg-card">
      <table className="w-full min-w-160 text-left text-sm">
        <caption className="sr-only">Tasks in {project?.name}</caption>
        <thead className="border-b text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">
              Title
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Status
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Priority
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Due
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Assignee
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                No tasks match.
              </td>
            </tr>
          )}
          {sorted.map((task) => {
            const column = COLUMNS.find((c) => c.status === task.status)!;
            const assignee = memberName(task.assigneeId);
            const overdue = task.status !== "DONE" && isOverdue(task.dueDate);
            return (
              <tr key={task.id} className="border-b last:border-b-0 hover:bg-accent/60">
                <td className="px-4 py-2">
                  <button
                    type="button"
                    onClick={() => setTaskDialog({ mode: "edit", taskId: task.id })}
                    className="min-h-11 rounded-md text-left font-medium hover:text-primary"
                  >
                    {task.title}
                  </button>
                </td>
                <td className="px-4 py-2">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span aria-hidden className={cn("size-2 rounded-full", column.dot)} />
                    {column.title}
                  </span>
                </td>
                <td className="px-4 py-2">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td
                  className={cn(
                    "px-4 py-2",
                    overdue ? "font-medium text-destructive" : "text-muted-foreground",
                  )}
                >
                  {task.dueDate ? formatDue(task.dueDate) : "—"}
                  {overdue && <span className="sr-only"> (overdue)</span>}
                </td>
                <td className="px-4 py-2">
                  {assignee ? (
                    <span className="flex items-center gap-2">
                      <AssigneeChip name={assignee} />
                      <span aria-hidden>{assignee}</span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Unassigned</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

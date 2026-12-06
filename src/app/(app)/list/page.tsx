import { AssigneeChip } from "@/components/assignee-chip";
import { PriorityBadge } from "@/components/priority-badge";
import { COLUMNS } from "@/lib/columns";
import { tasks } from "@/lib/mock-data";
import { formatDue } from "@/lib/utils";

const statusLabel = Object.fromEntries(COLUMNS.map((c) => [c.status, c.title]));

export default function ListPage() {
  return (
    // Wide table scrolls in its own box on phones
    <div className="overflow-x-auto rounded-card border bg-card">
      <table className="w-full min-w-160 text-left text-sm">
        <thead className="border-b text-xs text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Priority</th>
            <th className="px-4 py-3 font-medium">Due</th>
            <th className="px-4 py-3 font-medium">Assignee</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="border-b last:border-b-0 hover:bg-accent/60">
              <td className="px-4 py-3 font-medium">{task.title}</td>
              <td className="px-4 py-3 text-muted-foreground">{statusLabel[task.status]}</td>
              <td className="px-4 py-3">
                <PriorityBadge priority={task.priority} />
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {task.dueDate ? formatDue(task.dueDate) : "—"}
              </td>
              <td className="px-4 py-3">
                {task.assignee ? (
                  <span className="flex items-center gap-2">
                    <AssigneeChip assignee={task.assignee} />
                    <span aria-hidden>{task.assignee.name}</span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">Unassigned</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

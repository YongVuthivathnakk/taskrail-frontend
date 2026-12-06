import { initials } from "@/lib/utils";
import type { Assignee } from "@/lib/types";

export function AssigneeChip({ assignee }: { assignee: Assignee }) {
  return (
    <span
      title={assignee.name}
      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-semibold text-primary-dark"
    >
      <span aria-hidden>{initials(assignee.name)}</span>
      <span className="sr-only">Assigned to {assignee.name}</span>
    </span>
  );
}

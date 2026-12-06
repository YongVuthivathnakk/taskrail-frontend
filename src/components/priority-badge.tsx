import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TaskPriority } from "@/lib/types";

const styles: Record<TaskPriority, { label: string; className: string }> = {
  HIGH: { label: "High", className: "bg-priority-high-bg text-priority-high-fg" },
  MEDIUM: { label: "Medium", className: "bg-priority-medium-bg text-priority-medium-fg" },
  LOW: { label: "Low", className: "bg-priority-low-bg text-priority-low-fg" },
};

/** Always shows the word, never color alone. */
export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const { label, className } = styles[priority];
  return <Badge className={cn("rounded-full text-xs font-medium", className)}>{label}</Badge>;
}

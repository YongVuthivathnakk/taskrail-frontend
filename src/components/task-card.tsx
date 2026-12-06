"use client";

import { useDraggable } from "@dnd-kit/core";
import { Calendar } from "lucide-react";
import { AssigneeChip } from "@/components/assignee-chip";
import { PriorityBadge } from "@/components/priority-badge";
import { cn, formatDue } from "@/lib/utils";
import type { Task } from "@/lib/types";

/** Presentational card, also used inside the DragOverlay. A real <button> so it is focusable. */
export function TaskCardView({
  task,
  className,
  ...props
}: { task: Task } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full cursor-grab touch-none flex-col gap-3 rounded-card border bg-card p-3.5 text-left transition-colors hover:border-input active:cursor-grabbing",
        className,
      )}
      {...props}
    >
      <span className="text-sm font-medium">{task.title}</span>
      <span className="flex items-center gap-3">
        <PriorityBadge priority={task.priority} />
        {task.dueDate && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar aria-hidden className="size-3.5" strokeWidth={1.8} />
            <span className="sr-only">Due </span>
            {formatDue(task.dueDate)}
          </span>
        )}
        {task.assignee && (
          <span className="ml-auto">
            <AssigneeChip assignee={task.assignee} />
          </span>
        )}
      </span>
    </button>
  );
}

export function TaskCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id });

  return (
    <TaskCardView
      ref={setNodeRef}
      task={task}
      className={cn(isDragging && "opacity-40")}
      {...attributes}
      {...listeners}
    />
  );
}

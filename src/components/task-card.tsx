"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Calendar, GripVertical } from "lucide-react";
import { AssigneeChip } from "@/components/assignee-chip";
import { PriorityBadge } from "@/components/priority-badge";
import { cn, formatDue, isOverdue } from "@/lib/utils";
import type { Task } from "@/lib/types";

interface CardProps {
  task: Task;
  assigneeName: string | null;
  onOpen?: () => void;
}

/** Card content. Also rendered inside the DragOverlay while dragging. */
export function TaskCardView({
  task,
  assigneeName,
  onOpen,
  className,
  handle,
  ...props
}: CardProps & { handle?: React.ReactNode } & React.ComponentProps<"div">) {
  const overdue = task.status !== "DONE" && isOverdue(task.dueDate);

  return (
    <div
      className={cn(
        "group relative flex flex-col gap-3 rounded-card border bg-card p-3.5 transition-colors hover:border-input",
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-2">
        {/* Stretched button: the whole card opens the task */}
        <button
          type="button"
          onClick={onOpen}
          className="flex-1 text-left text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
        >
          {task.title}
        </button>
        {handle}
      </div>
      <div className="flex items-center gap-3">
        <PriorityBadge priority={task.priority} />
        {task.dueDate && (
          <span
            className={cn(
              "flex items-center gap-1 text-xs",
              overdue ? "font-medium text-destructive" : "text-muted-foreground",
            )}
          >
            <Calendar aria-hidden className="size-3.5" strokeWidth={1.8} />
            <span className="sr-only">{overdue ? "Overdue, was due " : "Due "}</span>
            {formatDue(task.dueDate)}
          </span>
        )}
        {assigneeName && (
          <span className="ml-auto">
            <AssigneeChip name={assigneeName} />
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Sortable card: drag it above or below other cards, or into another column.
 * Mouse/touch: drag anywhere on the card (a click still opens it).
 * Keyboard: focus the grip, Space to pick up, arrows to move, Space to drop.
 */
export function TaskCard(props: CardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.task.id });

  return (
    <TaskCardView
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...props}
      onPointerDown={listeners?.onPointerDown as React.PointerEventHandler<HTMLDivElement>}
      className={cn("cursor-grab touch-none active:cursor-grabbing", isDragging && "opacity-40")}
      handle={
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          onKeyDown={listeners?.onKeyDown as React.KeyboardEventHandler<HTMLButtonElement>}
          aria-label={`Move task: ${props.task.title}`}
          className="relative z-10 -my-1 -mr-1.5 rounded-md p-1 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
        >
          <GripVertical aria-hidden className="size-4" strokeWidth={1.8} />
        </button>
      }
    />
  );
}

"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { TaskCard } from "@/components/task-card";
import { Button } from "@/components/ui/button";
import type { COLUMNS } from "@/lib/columns";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/types";

export function BoardColumn({
  column,
  tasks,
  memberName,
  onOpenTask,
  onAddTask,
}: {
  column: (typeof COLUMNS)[number];
  tasks: Task[];
  memberName: (id: string | null) => string | null;
  onOpenTask: (id: string) => void;
  onAddTask: () => void;
}) {
  // The column itself is a drop target too, so empty columns accept cards.
  const { setNodeRef, isOver } = useDroppable({ id: column.status });
  const headingId = `col-${column.status}`;

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className={cn(
        "flex min-w-0 flex-[1_1_280px] flex-col gap-3 rounded-column border bg-column p-3 transition-colors",
        isOver && "border-primary-secondary",
      )}
    >
      <header className="flex items-center gap-2 pl-1">
        <span aria-hidden className={cn("size-2 rounded-full", column.dot)} />
        <h2 id={headingId} className="text-sm font-semibold">
          {column.title}
        </h2>
        <span className="rounded-full border bg-card px-2 text-xs font-medium text-muted-foreground">
          {tasks.length}
          <span className="sr-only"> tasks</span>
        </span>
        <Button
          variant="ghost"
          size="icon-lg"
          className="-my-1.5 ml-auto"
          aria-label={`Add task to ${column.title}`}
          onClick={onAddTask}
        >
          <Plus aria-hidden className="size-4" strokeWidth={1.8} />
        </Button>
      </header>

      {/* tasks arrive already sorted by position */}
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul className="flex min-h-24 flex-col gap-3">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard
                task={task}
                assigneeName={memberName(task.assigneeId)}
                onOpen={() => onOpenTask(task.id)}
              />
            </li>
          ))}
          {tasks.length === 0 && (
            <li className="rounded-card border border-dashed border-input p-4 text-center text-xs text-muted-foreground">
              Drop tasks here
            </li>
          )}
        </ul>
      </SortableContext>
    </section>
  );
}

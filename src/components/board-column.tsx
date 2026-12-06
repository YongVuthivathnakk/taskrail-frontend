"use client";

import { useDroppable } from "@dnd-kit/core";
import { TaskCard } from "@/components/task-card";
import type { COLUMNS } from "@/lib/columns";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/types";

export function BoardColumn({
  column,
  tasks,
}: {
  column: (typeof COLUMNS)[number];
  tasks: Task[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.status });
  const headingId = `col-${column.status}`;

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className={cn(
        "flex min-w-0 flex-[1_1_280px] flex-col gap-3 rounded-column border bg-column p-3 transition-colors",
        isOver && "border-primary",
      )}
    >
      <header className="flex items-center gap-2 px-1 py-1">
        <span aria-hidden className={cn("size-2 rounded-full", column.dot)} />
        <h2 id={headingId} className="text-sm font-semibold">
          {column.title}
        </h2>
        <span className="rounded-full border bg-card px-2 text-xs font-medium text-muted-foreground">
          {tasks.length}
          <span className="sr-only"> tasks</span>
        </span>
      </header>

      <ul className="flex min-h-24 flex-col gap-3">
        {tasks.map((task) => (
          <li key={task.id}>
            <TaskCard task={task} />
          </li>
        ))}
        {tasks.length === 0 && (
          <li className="rounded-card border border-dashed border-input p-4 text-center text-xs text-muted-foreground">
            Drop tasks here
          </li>
        )}
      </ul>
    </section>
  );
}

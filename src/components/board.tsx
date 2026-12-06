"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { ChevronDown } from "lucide-react";
import { BoardColumn } from "@/components/board-column";
import { TaskCardView } from "@/components/task-card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { COLUMNS } from "@/lib/columns";
import type { Task, TaskPriority, TaskStatus } from "@/lib/types";

const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
];

export function Board({ initialTasks }: { initialTasks: Task[] }) {
  // Local state for now; later this becomes a TanStack Query mutation to the Task service.
  const [tasks, setTasks] = useState(initialTasks);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority[]>([]);
  const [assigneeFilter, setAssigneeFilter] = useState<string[]>([]);

  const sensors = useSensors(
    // Small distance so a click (open task) is not treated as a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  );

  const assignees = useMemo(() => {
    const byId = new Map(tasks.flatMap((t) => (t.assignee ? [[t.assignee.id, t.assignee]] : [])));
    return [...byId.values()];
  }, [tasks]);

  const visible = tasks.filter(
    (t) =>
      (priorityFilter.length === 0 || priorityFilter.includes(t.priority)) &&
      (assigneeFilter.length === 0 || (t.assignee && assigneeFilter.includes(t.assignee.id))),
  );

  const activeTask = tasks.find((t) => t.id === activeId);

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over) return;
    const status = over.id as TaskStatus;
    setTasks((prev) => prev.map((t) => (t.id === active.id ? { ...t, status } : t)));
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto text-sm text-muted-foreground">Sprint 4 · Dec 1 – Dec 14</p>
        <FilterMenu
          label="Assignee"
          options={assignees.map((a) => ({ value: a.id, label: a.name }))}
          selected={assigneeFilter}
          onChange={setAssigneeFilter}
        />
        <FilterMenu
          label="Priority"
          options={PRIORITIES}
          selected={priorityFilter}
          onChange={setPriorityFilter}
        />
      </div>

      <DndContext
        id="board"
        sensors={sensors}
        onDragStart={({ active }) => setActiveId(String(active.id))}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="flex flex-wrap items-start gap-4">
          {COLUMNS.map((column) => (
            <BoardColumn
              key={column.status}
              column={column}
              tasks={visible.filter((t) => t.status === column.status)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? <TaskCardView task={activeTask} className="rotate-1" /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

function FilterMenu<T extends string>({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  selected: T[];
  onChange: (next: T[]) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="rounded-full bg-card">
          {label}
          {selected.length > 0 && <span className="text-primary">({selected.length})</span>}
          <ChevronDown aria-hidden strokeWidth={1.8} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {options.map((option) => (
          <DropdownMenuCheckboxItem
            key={option.value}
            checked={selected.includes(option.value)}
            onSelect={(e) => e.preventDefault()}
            onCheckedChange={(checked) =>
              onChange(
                checked ? [...selected, option.value] : selected.filter((v) => v !== option.value),
              )
            }
          >
            {option.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

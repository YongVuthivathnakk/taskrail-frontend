"use client";

import { useState } from "react";
import {
  closestCorners,
  defaultDropAnimationSideEffects,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DropAnimation,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { ChevronDown } from "lucide-react";
import { BoardColumn } from "@/components/board-column";
import { NoProject } from "@/components/no-project";
import { TaskCardView } from "@/components/task-card";
import { useProjectData } from "@/components/use-project-data";
import { useWorkspace } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { COLUMNS } from "@/lib/columns";
import { useUpdateTask } from "@/lib/queries";
import type { Task, TaskPriority, TaskStatus } from "@/lib/types";

/** Task ids per column, in display order. */
type Columns = Record<TaskStatus, string[]>;

function groupColumns(tasks: Task[]): Columns {
  const byOrder = [...tasks].sort(
    (a, b) => a.position - b.position || a.createdAt.localeCompare(b.createdAt),
  );
  const ids = (status: TaskStatus) => byOrder.filter((t) => t.status === status).map((t) => t.id);
  return { TODO: ids("TODO"), IN_PROGRESS: ids("IN_PROGRESS"), DONE: ids("DONE") };
}

/** The overlay glides into the card's new slot; the slot stays faded until it lands. */
const dropAnimation: DropAnimation = {
  duration: 200,
  easing: "cubic-bezier(0.2, 0, 0, 1)",
  sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: "0.4" } } }),
};

/** An id is either a column (status) or a task inside one. */
function findColumn(columns: Columns, id: UniqueIdentifier): TaskStatus | undefined {
  if (id in columns) return id as TaskStatus;
  return (Object.keys(columns) as TaskStatus[]).find((s) => columns[s].includes(String(id)));
}

/**
 * Fractional ranking: a dropped card gets a position between its new neighbours,
 * so a move is a single PATCH and no other task has to be renumbered.
 */
function positionBetween(before: number | undefined, after: number | undefined) {
  if (before !== undefined && after !== undefined) return (before + after) / 2;
  if (before !== undefined) return before + 1;
  if (after !== undefined) return after - 1;
  return 0;
}

const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
];

export function Board() {
  const { projectsLoading, setTaskDialog } = useWorkspace();
  const { project, tasks, members, memberName, isPending } = useProjectData();
  const updateTask = useUpdateTask(project?.id ?? "");
  const [activeId, setActiveId] = useState<string | null>(null);
  // While dragging, and until the save has updated the cache, the board shows this
  // order instead of the server order (otherwise the card flashes back to its old slot).
  const [dragColumns, setDragColumns] = useState<Columns | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority[]>([]);
  const [assigneeFilter, setAssigneeFilter] = useState<string[]>([]);

  const sensors = useSensors(
    // Small distance so a click (open task) is not treated as a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  if (!projectsLoading && !project) return <NoProject />;
  if (projectsLoading || isPending) return <BoardSkeleton />;

  const visible = tasks.filter(
    (t) =>
      (priorityFilter.length === 0 || priorityFilter.includes(t.priority)) &&
      (assigneeFilter.length === 0 || (t.assigneeId && assigneeFilter.includes(t.assigneeId))),
  );
  const activeTask = tasks.find((t) => t.id === activeId);
  const serverColumns = groupColumns(visible);
  const columns = dragColumns ?? serverColumns;
  const byId = new Map(tasks.map((t) => [t.id, t]));

  function resetDrag() {
    setActiveId(null);
    setDragColumns(null);
  }

  // Card dragged over another column: move it into that column's preview list.
  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over || !dragColumns) return;
    const from = findColumn(dragColumns, active.id);
    const to = findColumn(dragColumns, over.id);
    if (!from || !to || from === to) return;
    setDragColumns((cols) => {
      if (!cols) return cols;
      const target = [...cols[to]];
      const overIndex = target.indexOf(String(over.id));
      target.splice(overIndex >= 0 ? overIndex : target.length, 0, String(active.id));
      return { ...cols, [from]: cols[from].filter((id) => id !== active.id), [to]: target };
    });
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    const cols = dragColumns;
    const task = byId.get(String(active.id));
    setActiveId(null);
    if (!over || !cols || !task) return setDragColumns(null);

    // Final order of the column the card ended up in
    const status = findColumn(cols, active.id)!;
    let ids = cols[status];
    const from = ids.indexOf(task.id);
    const to = ids.indexOf(String(over.id));
    if (to >= 0 && to !== from) ids = arrayMove(ids, from, to);
    const index = ids.indexOf(task.id);

    // Dropped back where it started: nothing to save
    if (status === task.status && serverColumns[status].indexOf(task.id) === index) {
      return setDragColumns(null);
    }

    // Keep showing the dropped order while the save runs, so the drop animation
    // lands on the new slot and nothing jumps.
    setDragColumns({ ...cols, [status]: ids });

    const position = positionBetween(
      byId.get(ids[index - 1])?.position,
      byId.get(ids[index + 1])?.position,
    );
    // Optimistic update; the Task service confirms (or we roll back).
    // When it settles the cache holds the new order (or the rolled-back one on error).
    updateTask.mutate(
      { id: task.id, input: { status, position } },
      { onSettled: () => setDragColumns(null) },
    );
  }

  const columnOf = (id: UniqueIdentifier) => {
    const status = findColumn(columns, id);
    return COLUMNS.find((c) => c.status === status)?.title ?? "the board";
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto text-sm text-muted-foreground">
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"} · drag cards to reorder or change
          status
        </p>
        <FilterMenu
          label="Assignee"
          options={members.map((m) => ({ value: m.id, label: m.name }))}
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
        collisionDetection={closestCorners}
        onDragStart={({ active }) => {
          setActiveId(String(active.id));
          setDragColumns(serverColumns);
        }}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={resetDrag}
        accessibility={{
          announcements: {
            onDragStart: () => "Picked up task. Use the arrow keys to move it, Space to drop.",
            onDragOver: ({ over }) => (over ? `Over ${columnOf(over.id)}` : "Not over a column"),
            onDragEnd: ({ over }) =>
              over ? `Dropped in ${columnOf(over.id)}` : "Task returned to where it was",
            onDragCancel: () => "Move cancelled",
          },
        }}
      >
        <div className="flex flex-wrap items-start gap-4">
          {COLUMNS.map((column) => (
            <BoardColumn
              key={column.status}
              column={column}
              tasks={columns[column.status].map((id) => byId.get(id)!)}
              memberName={memberName}
              onOpenTask={(taskId) => setTaskDialog({ mode: "edit", taskId })}
              onAddTask={() => setTaskDialog({ mode: "create", status: column.status })}
            />
          ))}
        </div>
        <DragOverlay dropAnimation={dropAnimation}>
          {activeTask ? (
            <TaskCardView
              task={activeTask}
              assigneeName={memberName(activeTask.assigneeId)}
              className="cursor-grabbing border-primary-secondary"
            />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

function BoardSkeleton() {
  return (
    <div className="flex flex-wrap gap-4" aria-busy="true" aria-label="Loading tasks">
      {COLUMNS.map((c) => (
        <div
          key={c.status}
          className="flex flex-[1_1_280px] flex-col gap-3 rounded-column border bg-column p-3"
        >
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-20 w-full rounded-card" />
        </div>
      ))}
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
      <DropdownMenuContent align="end" className="w-48">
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

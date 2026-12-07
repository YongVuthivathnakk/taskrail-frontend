"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useProjectData } from "@/components/use-project-data";
import { useWorkspace } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { COLUMNS } from "@/lib/columns";
import { useCreateTask, useDeleteTask, useTasks, useUpdateTask } from "@/lib/queries";
import type { Task, TaskInput, TaskPriority, TaskStatus, TeamMember } from "@/lib/types";
import { fromDateInput, timeAgo, toDateInput } from "@/lib/utils";

const UNASSIGNED = "unassigned"; // Radix Select items cannot use an empty string

/** Create-task and task-detail dialog, opened from the board, list and header. */
export function TaskDialog() {
  const { taskDialog, setTaskDialog, activeProject } = useWorkspace();
  const { members } = useProjectData();
  const { data: tasks = [] } = useTasks(activeProject?.id);

  const task =
    taskDialog?.mode === "edit" ? tasks.find((t) => t.id === taskDialog.taskId) : undefined;
  const open = !!activeProject && (taskDialog?.mode === "create" || !!task);
  const close = () => setTaskDialog(null);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          // key: fresh form state for each task
          <TaskForm
            key={task?.id ?? "new"}
            projectId={activeProject.id}
            task={task}
            initialStatus={taskDialog?.mode === "create" ? taskDialog.status : "TODO"}
            members={members}
            onDone={close}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function TaskForm({
  projectId,
  task,
  initialStatus,
  members,
  onDone,
}: {
  projectId: string;
  task?: Task;
  initialStatus: TaskStatus;
  members: TeamMember[];
  onDone: () => void;
}) {
  const createTask = useCreateTask(projectId);
  const updateTask = useUpdateTask(projectId);
  const deleteTask = useDeleteTask(projectId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? initialStatus);
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? "MEDIUM");
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId ?? UNASSIGNED);
  const [dueDate, setDueDate] = useState(toDateInput(task?.dueDate ?? null));

  const saving = createTask.isPending || updateTask.isPending;
  const creator = task && members.find((m) => m.id === task.createdById);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    const input: TaskInput = {
      title: title.trim(),
      description: description.trim() || null,
      status,
      priority,
      assigneeId: assigneeId === UNASSIGNED ? null : assigneeId,
      dueDate: fromDateInput(dueDate),
    };
    if (task) updateTask.mutate({ id: task.id, input }, { onSuccess: onDone });
    else createTask.mutate(input, { onSuccess: onDone });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <DialogHeader>
        <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
        <DialogDescription>
          {task
            ? `Created by ${creator?.name ?? "a former member"} · updated ${timeAgo(task.updatedAt)}`
            : "Add a task to this project. Assigning it notifies the assignee."}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="task-title">Title</Label>
        <Input
          id="task-title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "task-title-error" : undefined}
          maxLength={200}
          autoFocus
        />
        {error && (
          <p id="task-title-error" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="task-description">Description</Label>
        <Textarea
          id="task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Optional details"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="task-status">Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus)}>
            <SelectTrigger id="task-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {COLUMNS.map((c) => (
                <SelectItem key={c.status} value={c.status}>
                  {c.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="task-priority">Priority</Label>
          <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
            <SelectTrigger id="task-priority" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="HIGH">High</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="LOW">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="task-assignee">Assignee</Label>
          <Select value={assigneeId} onValueChange={setAssigneeId}>
            <SelectTrigger id="task-assignee" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
              {members.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="task-due">Due date</Label>
          <Input
            id="task-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
      </div>

      <DialogFooter className="gap-2 sm:justify-between">
        {task ? (
          <Button type="button" variant="destructive" onClick={() => setConfirmDelete(true)}>
            <Trash2 aria-hidden strokeWidth={1.8} />
            Delete
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : task ? "Save changes" : "Create task"}
          </Button>
        </div>
      </DialogFooter>

      {task && (
        <ConfirmDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          title="Delete this task?"
          description={`"${task.title}" will be removed for everyone on the team.`}
          confirmLabel="Delete task"
          onConfirm={() => deleteTask.mutate(task.id, { onSuccess: onDone })}
        />
      )}
    </form>
  );
}

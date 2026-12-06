"use client";

import { useState } from "react";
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
import { useCreateProject } from "@/lib/queries";

export function ProjectDialog() {
  const { projectDialogOpen, setProjectDialogOpen } = useWorkspace();
  return (
    <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
      <DialogContent className="sm:max-w-md">
        {projectDialogOpen && <ProjectForm onDone={() => setProjectDialogOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function ProjectForm({ onDone }: { onDone: () => void }) {
  const { me, setActiveProjectId } = useWorkspace();
  const createProject = useCreateProject();
  const teams = me?.teams ?? [];
  const [name, setName] = useState("");
  const [teamId, setTeamId] = useState(teams[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return setError("Name is required");
    if (!teamId) return setError("You need to be in a team first");
    createProject.mutate(
      { name: name.trim(), teamId },
      {
        onSuccess: (project) => {
          setActiveProjectId(project.id);
          onDone();
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <DialogHeader>
        <DialogTitle>New project</DialogTitle>
        <DialogDescription>Everyone in the team can see and edit its tasks.</DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="project-name">Name</Label>
        <Input
          id="project-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "project-error" : undefined}
          maxLength={100}
          autoFocus
        />
        {error && (
          <p id="project-error" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>

      {teams.length > 1 && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="project-team">Team</Label>
          <Select value={teamId} onValueChange={setTeamId}>
            <SelectTrigger id="project-team" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {teams.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={createProject.isPending}>
          {createProject.isPending ? "Creating…" : "Create project"}
        </Button>
      </DialogFooter>
    </form>
  );
}

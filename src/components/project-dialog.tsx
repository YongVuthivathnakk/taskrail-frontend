"use client";

import { useState } from "react";
import { useTeam } from "@/components/team-provider";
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
  const { activeTeam } = useTeam();
  const { setActiveProjectId } = useWorkspace();
  const createProject = useCreateProject();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return setError("Name is required");
    createProject.mutate(
      { name: name.trim(), teamId: activeTeam.id },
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
        <DialogDescription>
          Everyone in {activeTeam.name} can see and edit its tasks.
        </DialogDescription>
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

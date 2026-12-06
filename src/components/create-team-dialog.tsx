"use client";

import { useState } from "react";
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
import { useCreateTeam } from "@/lib/team-queries";
import type { TeamSummary } from "@/lib/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (team: TeamSummary) => void;
}

/** "Create team": a name field. The creator becomes the team's OWNER (POST /teams). */
export function CreateTeamDialog({ open, onOpenChange, onCreated }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <TeamForm
            onCancel={() => onOpenChange(false)}
            onCreated={(team) => {
              onOpenChange(false);
              onCreated(team);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function TeamForm({
  onCancel,
  onCreated,
}: {
  onCancel: () => void;
  onCreated: (team: TeamSummary) => void;
}) {
  const createTeam = useCreateTeam();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return setError("Name is required");
    createTeam.mutate({ name: name.trim() }, { onSuccess: onCreated });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <DialogHeader>
        <DialogTitle>Create team</DialogTitle>
        <DialogDescription>You will be the team owner and can add members.</DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="team-name">Name</Label>
        <Input
          id="team-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "team-error" : undefined}
          maxLength={60}
          autoFocus
        />
        {error && (
          <p id="team-error" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>

      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={createTeam.isPending}>
          {createTeam.isPending ? "Creating…" : "Create team"}
        </Button>
      </DialogFooter>
    </form>
  );
}

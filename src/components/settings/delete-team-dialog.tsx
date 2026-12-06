"use client";

import { useState } from "react";
import { useTeam } from "@/components/team-provider";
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
import { useDeleteTeam } from "@/lib/team-queries";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The delete button only enables once the exact team name is typed (the server checks it too). */
export function DeleteTeamDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && <DeleteForm onCancel={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function DeleteForm({ onCancel }: { onCancel: () => void }) {
  const { activeTeam, exitActiveTeam } = useTeam();
  const deleteTeam = useDeleteTeam(activeTeam.id);
  const [typed, setTyped] = useState("");
  const matches = typed === activeTeam.name;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!matches) return;
    deleteTeam.mutate(typed, { onSuccess: exitActiveTeam });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Delete {activeTeam.name}?</DialogTitle>
        <DialogDescription>
          This deletes the team, all of its projects and their tasks, for every member. This cannot
          be undone.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="confirm-team-name">
          Type <span className="font-semibold">{activeTeam.name}</span> to confirm
        </Label>
        <Input
          id="confirm-team-name"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
      </div>

      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="destructive" disabled={!matches || deleteTeam.isPending}>
          {deleteTeam.isPending ? "Deleting…" : "Delete this team"}
        </Button>
      </DialogFooter>
    </form>
  );
}

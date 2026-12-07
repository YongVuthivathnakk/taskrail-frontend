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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLE_LABEL } from "@/lib/roles";
import { useTeamMembers, useTransferOwnership } from "@/lib/team-queries";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Pick a member, then confirm. The new owner gets every right; you become an admin. */
export function TransferOwnershipDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && <TransferForm onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function TransferForm({ onDone }: { onDone: () => void }) {
  const { activeTeam } = useTeam();
  const { data: members = [], isPending } = useTeamMembers(activeTeam.id);
  const transfer = useTransferOwnership(activeTeam.id);
  const [newOwnerId, setNewOwnerId] = useState("");
  const candidates = members.filter((m) => m.role !== "OWNER");
  const newOwner = candidates.find((m) => m.id === newOwnerId);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (newOwner) transfer.mutate(newOwner, { onSuccess: onDone });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Transfer ownership of {activeTeam.name}</DialogTitle>
        <DialogDescription>
          The new owner can manage members, transfer ownership and delete the team. You will become
          an admin and cannot undo this yourself.
        </DialogDescription>
      </DialogHeader>

      {!isPending && candidates.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Add another member to the team first. Only a member can become the owner.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <Label htmlFor="new-owner">New owner</Label>
          <Select value={newOwnerId} onValueChange={setNewOwnerId}>
            <SelectTrigger id="new-owner" className="w-full">
              <SelectValue placeholder={isPending ? "Loading members…" : "Choose a member"} />
            </SelectTrigger>
            <SelectContent>
              {candidates.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.name} ({ROLE_LABEL[m.role].toLowerCase()})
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
        <Button type="submit" variant="destructive" disabled={!newOwner || transfer.isPending}>
          {transfer.isPending
            ? "Transferring…"
            : newOwner
              ? `Make ${newOwner.name.split(" ")[0]} the owner`
              : "Transfer ownership"}
        </Button>
      </DialogFooter>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useTeam } from "@/components/team-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAddMember } from "@/lib/team-queries";
import type { AssignableRole } from "@/lib/types";

/** ADMIN/OWNER: add a registered user by email as a member or admin. */
export function AddMemberForm() {
  const { activeTeam } = useTeam();
  const addMember = useAddMember(activeTeam.id);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AssignableRole>("MEMBER");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    addMember.mutate({ email: email.trim(), role }, { onSuccess: () => setEmail("") });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-3 rounded-card border bg-card p-4"
    >
      <div className="flex min-w-56 flex-1 flex-col gap-2">
        <Label htmlFor="add-email">Add member by email</Label>
        <Input
          id="add-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="teammate@example.com"
        />
      </div>
      <div className="flex w-36 flex-col gap-2">
        <Label htmlFor="add-role">Role</Label>
        <Select value={role} onValueChange={(v) => setRole(v as AssignableRole)}>
          <SelectTrigger id="add-role" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MEMBER">Member</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" disabled={addMember.isPending}>
        {addMember.isPending ? "Adding…" : "Add"}
      </Button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { UserMinus } from "lucide-react";
import { AssigneeChip } from "@/components/assignee-chip";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useTeam } from "@/components/team-provider";
import { useWorkspace } from "@/components/workspace";
import { Badge } from "@/components/ui/badge";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useAddMember, useRemoveMember, useTeamMembers } from "@/lib/queries";
import type { TeamMember, TeamRole, TeamSummary } from "@/lib/types";

/** Members of the active team. */
export default function TeamPage() {
  const { activeTeam } = useTeam();
  const { me } = useWorkspace();
  if (!me) return <Skeleton className="mx-auto h-64 w-full max-w-2xl rounded-card" />;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <TeamSection team={activeTeam} myId={me.id} />
    </div>
  );
}

function TeamSection({ team, myId }: { team: TeamSummary; myId: string }) {
  const { data: members = [], isPending } = useTeamMembers(team.id);
  const removeMember = useRemoveMember(team.id);
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  // Hides add/remove for members. A UI hint only: the User service enforces it.
  const isAdmin = team.role === "ADMIN";

  return (
    <section aria-labelledby={`team-${team.id}`} className="flex flex-col gap-4">
      <div>
        <h2 id={`team-${team.id}`} className="text-base font-semibold">
          {team.name}
        </h2>
        <p className="text-muted-foreground">
          {isAdmin
            ? "You are an admin: you can add and remove members."
            : "Only admins can change who is in this team."}
        </p>
      </div>

      <ul className="overflow-hidden rounded-card border bg-card">
        {isPending && (
          <li className="p-4">
            <Skeleton className="h-10 w-full" />
          </li>
        )}
        {members.map((m) => (
          <li key={m.id} className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0">
            <AssigneeChip name={m.name} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">
                {m.name}
                {m.id === myId && <span className="text-muted-foreground"> (you)</span>}
              </span>
              <span className="truncate text-xs text-muted-foreground">{m.email}</span>
            </div>
            <Badge variant={m.role === "ADMIN" ? "default" : "secondary"} className="rounded-full">
              {m.role === "ADMIN" ? "Admin" : "Member"}
            </Badge>
            {isAdmin && m.id !== myId && (
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label={`Remove ${m.name}`}
                onClick={() => setRemoving(m)}
              >
                <UserMinus aria-hidden className="size-4" strokeWidth={1.8} />
              </Button>
            )}
          </li>
        ))}
      </ul>

      {isAdmin && <AddMemberForm teamId={team.id} />}

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`Remove ${removing?.name}?`}
        description="They will lose access to this team's projects and tasks."
        confirmLabel="Remove member"
        onConfirm={() => removing && removeMember.mutate(removing.id)}
      />
    </section>
  );
}

function AddMemberForm({ teamId }: { teamId: string }) {
  const addMember = useAddMember(teamId);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamRole>("MEMBER");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    addMember.mutate({ email: email.trim(), role }, { onSuccess: () => setEmail("") });
  }

  const emailId = `add-email-${teamId}`;
  const roleId = `add-role-${teamId}`;

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-3 rounded-card border bg-card p-4"
    >
      <div className="flex min-w-56 flex-1 flex-col gap-2">
        <Label htmlFor={emailId}>Add member by email</Label>
        <Input
          id={emailId}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="teammate@example.com"
        />
      </div>
      <div className="flex w-36 flex-col gap-2">
        <Label htmlFor={roleId}>Role</Label>
        <Select value={role} onValueChange={(v) => setRole(v as TeamRole)}>
          <SelectTrigger id={roleId} className="w-full">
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

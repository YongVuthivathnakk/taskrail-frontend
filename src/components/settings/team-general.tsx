"use client";

import { useState } from "react";
import { DangerZone } from "@/components/settings/danger-zone";
import { useTeam } from "@/components/team-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { canManage, isOwner } from "@/lib/roles";
import { useRenameTeam } from "@/lib/team-queries";
import type { TeamRole } from "@/lib/types";

const ROLE_PHRASE: Record<TeamRole, string> = {
  OWNER: "the owner",
  ADMIN: "an admin",
  MEMBER: "a member",
};

/** General tab: team name (ADMIN/OWNER can rename) and, for the OWNER, the danger zone. */
export function TeamGeneral() {
  const { activeTeam, role } = useTeam();

  return (
    <div className="flex flex-col gap-8">
      <section
        aria-labelledby="team-name-heading"
        className="flex flex-col gap-4 rounded-card border bg-card p-6"
      >
        <div>
          <h2 id="team-name-heading" className="text-base font-semibold">
            Team name
          </h2>
          <p className="text-muted-foreground">You are {ROLE_PHRASE[role]} of this team.</p>
        </div>
        {canManage(role) ? (
          // key: reset the field when the name changes elsewhere (or after a rename)
          <RenameForm key={activeTeam.name} />
        ) : (
          <p className="font-medium">{activeTeam.name}</p>
        )}
      </section>

      {isOwner(role) && <DangerZone />}
    </div>
  );
}

function RenameForm() {
  const { activeTeam } = useTeam();
  const rename = useRenameTeam(activeTeam.id);
  const [name, setName] = useState(activeTeam.name);
  const [error, setError] = useState<string | null>(null);
  const trimmed = name.trim();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!trimmed) return setError("Name is required");
    rename.mutate(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3" noValidate>
      <div className="flex min-w-56 flex-1 flex-col gap-2">
        <Label htmlFor="rename-team">Name</Label>
        <Input
          id="rename-team"
          value={name}
          maxLength={60}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "rename-error" : undefined}
        />
        {error && (
          <p id="rename-error" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
      <Button type="submit" disabled={rename.isPending || trimmed === activeTeam.name}>
        {rename.isPending ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}

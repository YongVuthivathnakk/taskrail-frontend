"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useTeam } from "@/components/team-provider";
import { useWorkspace } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { teamHref } from "@/lib/active-team";
import { isOwner } from "@/lib/roles";
import { useLeaveTeam } from "@/lib/team-queries";

/** "Leave team" for admins and members. The owner must transfer ownership first. */
export function LeaveTeam() {
  const { activeTeam, role, exitActiveTeam } = useTeam();
  const { me } = useWorkspace();
  const leave = useLeaveTeam(activeTeam.id, me?.id ?? "");
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <section
      aria-labelledby="leave-heading"
      className="flex flex-wrap items-center gap-4 rounded-card border bg-card p-4"
    >
      <div className="min-w-56 flex-1">
        <h2 id="leave-heading" className="text-sm font-semibold">
          Leave team
        </h2>
        {isOwner(role) ? (
          <p className="text-sm text-muted-foreground">
            You own this team. Transfer ownership first (
            <Link
              href={`${teamHref(activeTeam.id, "settings")}?tab=general`}
              className="font-medium text-primary hover:underline"
            >
              General &gt; Danger zone
            </Link>
            ), then you can leave.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            You will lose access to {activeTeam.name}&apos;s projects and tasks.
          </p>
        )}
      </div>
      {!isOwner(role) && (
        <Button
          variant="outline"
          className="text-destructive"
          disabled={!me || leave.isPending}
          onClick={() => setConfirmOpen(true)}
        >
          <LogOut aria-hidden strokeWidth={1.8} />
          Leave team
        </Button>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Leave ${activeTeam.name}?`}
        description="You will need an admin to add you again."
        confirmLabel="Leave team"
        onConfirm={() => leave.mutate(undefined, { onSuccess: exitActiveTeam })}
      />
    </section>
  );
}

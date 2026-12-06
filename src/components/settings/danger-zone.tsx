"use client";

import { useState } from "react";
import { DeleteTeamDialog } from "@/components/settings/delete-team-dialog";
import { TransferOwnershipDialog } from "@/components/settings/transfer-ownership-dialog";
import { useTeam } from "@/components/team-provider";
import { Button } from "@/components/ui/button";

/** GitHub-style danger zone, shown to the OWNER only: transfer ownership, delete the team. */
export function DangerZone() {
  const { activeTeam } = useTeam();
  const [transferOpen, setTransferOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <section aria-labelledby="danger-zone-heading" className="flex flex-col gap-3">
      <h2 id="danger-zone-heading" className="text-base font-semibold text-destructive">
        Danger zone
      </h2>
      <div className="overflow-hidden rounded-card border border-destructive bg-card">
        <DangerRow
          title="Transfer ownership"
          description="Make another member the owner. You will become an admin of this team."
          action={
            <Button
              variant="outline"
              className="text-destructive"
              onClick={() => setTransferOpen(true)}
            >
              Transfer ownership
            </Button>
          }
        />
        <DangerRow
          title="Delete this team"
          description={
            activeTeam.isDefault
              ? "This is your default team. It cannot be deleted."
              : "Deletes the team, its projects and their tasks for everyone. This cannot be undone."
          }
          action={
            <Button
              variant="destructive"
              disabled={activeTeam.isDefault}
              onClick={() => setDeleteOpen(true)}
            >
              Delete team
            </Button>
          }
        />
      </div>

      <TransferOwnershipDialog open={transferOpen} onOpenChange={setTransferOpen} />
      <DeleteTeamDialog open={deleteOpen} onOpenChange={setDeleteOpen} />
    </section>
  );
}

function DangerRow({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 border-b border-destructive/30 p-4 last:border-b-0">
      <div className="min-w-56 flex-1">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

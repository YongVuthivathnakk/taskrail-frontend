"use client";

import { FolderPlus } from "lucide-react";
import { useTeam } from "@/components/team-provider";
import { useWorkspace } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { canManage } from "@/lib/roles";

/** Empty state when the user's teams have no projects yet. */
export function NoProject() {
  const { setProjectDialogOpen } = useWorkspace();
  const { activeTeam, role } = useTeam();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-card border bg-card p-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
        <FolderPlus aria-hidden className="size-5" strokeWidth={1.8} />
      </span>
      <h2 className="text-base font-semibold">
        {canManage(role) ? "Create your first project" : "No projects yet"}
      </h2>
      <p className="text-muted-foreground">
        {canManage(role)
          ? "Projects hold your team's tasks. Start one to get a board."
          : `Ask an admin of ${activeTeam.name} to create a project.`}
      </p>
      {canManage(role) && <Button onClick={() => setProjectDialogOpen(true)}>New project</Button>}
    </div>
  );
}

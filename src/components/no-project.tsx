"use client";

import { FolderPlus } from "lucide-react";
import { useWorkspace } from "@/components/workspace";
import { Button } from "@/components/ui/button";

/** Empty state when the user's teams have no projects yet. */
export function NoProject() {
  const { setProjectDialogOpen } = useWorkspace();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-card border bg-card p-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
        <FolderPlus aria-hidden className="size-5" strokeWidth={1.8} />
      </span>
      <h2 className="text-base font-semibold">Create your first project</h2>
      <p className="text-muted-foreground">
        Projects hold your team&apos;s tasks. Start one to get a board.
      </p>
      <Button onClick={() => setProjectDialogOpen(true)}>New project</Button>
    </div>
  );
}

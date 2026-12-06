"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { NoProject } from "@/components/no-project";
import { useTeam } from "@/components/team-provider";
import { useWorkspace } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { teamHref } from "@/lib/active-team";
import { useDeleteProject } from "@/lib/queries";
import { canManage } from "@/lib/roles";
import type { Project } from "@/lib/types";
import { cn, projectDot } from "@/lib/utils";

const created = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** All projects of the active team. Admins and the owner can create and delete them. */
export default function ProjectsPage() {
  const router = useRouter();
  const { activeTeam, role } = useTeam();
  const { projects, projectsLoading, setActiveProjectId, setProjectDialogOpen } = useWorkspace();
  const deleteProject = useDeleteProject();
  const [deleting, setDeleting] = useState<Project | null>(null);

  if (projectsLoading) return <Skeleton className="mx-auto h-64 w-full max-w-3xl rounded-card" />;
  if (projects.length === 0) return <NoProject />;

  function open(project: Project) {
    setActiveProjectId(project.id);
    router.push(teamHref(activeTeam.id, "board"));
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {projects.length} {projects.length === 1 ? "project" : "projects"} in {activeTeam.name}
        </p>
        {canManage(role) && (
          <Button onClick={() => setProjectDialogOpen(true)}>
            <Plus aria-hidden strokeWidth={1.8} />
            New project
          </Button>
        )}
      </div>

      <ul className="overflow-hidden rounded-card border bg-card">
        {projects.map((project, index) => (
          <li
            key={project.id}
            className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0"
          >
            <span
              aria-hidden
              className={cn("size-2.5 shrink-0 rounded-[3px]", projectDot(index))}
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">{project.name}</span>
              <span className="text-xs text-muted-foreground">
                Created {created(project.createdAt)}
              </span>
            </div>
            <Button variant="outline" onClick={() => open(project)}>
              Open board
              <ArrowRight aria-hidden strokeWidth={1.8} />
            </Button>
            {canManage(role) && (
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label={`Delete ${project.name}`}
                onClick={() => setDeleting(project)}
              >
                <Trash2 aria-hidden className="size-4" strokeWidth={1.8} />
              </Button>
            )}
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete "${deleting?.name}"?`}
        description="This deletes the project and all of its tasks. This cannot be undone."
        confirmLabel="Delete project"
        onConfirm={() => deleting && deleteProject.mutate(deleting.id)}
      />
    </div>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { MoreHorizontal, Plus, Search, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { NotificationsMenu } from "@/components/notifications-menu";
import { useTeam } from "@/components/team-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { useWorkspace } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { currentTeamPage } from "@/lib/active-team";
import { canManage } from "@/lib/roles";
import { useDeleteProject } from "@/lib/queries";
import { useState } from "react";

const pageTitles: Partial<Record<string, string>> = {
  projects: "Projects",
  notifications: "Notifications",
  settings: "Team settings",
};

export function Header() {
  const pathname = usePathname();
  const { activeTeam, role } = useTeam();
  const { activeProject, search, setSearch, setTaskDialog } = useWorkspace();
  const deleteProject = useDeleteProject();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const page = currentTeamPage(pathname);
  const pageTitle = page ? pageTitles[page] : "Page not found";
  const projectView = !pageTitle; // board and list show a project
  const title = pageTitle ?? activeProject?.name ?? "No project yet";

  return (
    <header className="flex flex-wrap items-center gap-4 border-b bg-card px-6 py-4 md:px-8">
      <div className="mr-auto flex min-w-0 items-center gap-1">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{activeTeam.name}</p>
          <h1 className="truncate text-[22px] font-semibold tracking-[-0.02em]">{title}</h1>
        </div>
        {/* Admin-only actions are hidden for members. A UI hint: the Task service enforces it. */}
        {projectView && activeProject && canManage(role) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-lg" aria-label="Project actions">
                <MoreHorizontal aria-hidden strokeWidth={1.8} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem variant="destructive" onSelect={() => setConfirmOpen(true)}>
                <Trash2 aria-hidden /> Delete project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {projectView && (
        <div className="relative w-full sm:w-70">
          <label htmlFor="search" className="sr-only">
            Search tasks
          </label>
          <Search
            aria-hidden
            strokeWidth={1.8}
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="search"
            type="search"
            placeholder="Search tasks"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      <div className="flex items-center gap-1">
        <ThemeToggle />
        <NotificationsMenu />
        <Button
          className="ml-1"
          disabled={!activeProject}
          onClick={() => setTaskDialog({ mode: "create", status: "TODO" })}
        >
          <Plus aria-hidden strokeWidth={1.8} />
          New task
        </Button>
      </div>

      {activeProject && (
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title={`Delete "${activeProject.name}"?`}
          description="This deletes the project and all of its tasks. This cannot be undone."
          confirmLabel="Delete project"
          onConfirm={() => deleteProject.mutate(activeProject.id)}
        />
      )}
    </header>
  );
}

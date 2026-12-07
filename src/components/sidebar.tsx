"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  FolderKanban,
  LayoutDashboard,
  List,
  Plus,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { useTeam } from "@/components/team-provider";
import { TeamSwitcher } from "@/components/team-switcher";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserMenu } from "@/components/user-menu";
import { useWorkspace } from "@/components/workspace";
import { currentTeamPage, teamHref, type TeamPage } from "@/lib/active-team";
import { useNotifications } from "@/lib/queries";
import { canManage } from "@/lib/roles";
import { cn, projectDot } from "@/lib/utils";

const nav: { page: TeamPage; label: string; icon: LucideIcon }[] = [
  { page: "board", label: "Board", icon: LayoutDashboard },
  { page: "list", label: "List", icon: List },
  { page: "projects", label: "Projects", icon: FolderKanban },
  { page: "notifications", label: "Notifications", icon: Bell },
  { page: "settings", label: "Settings", icon: Settings },
];

const itemClass =
  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium transition-colors hover:bg-accent";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeTeam, role } = useTeam();
  const page = currentTeamPage(pathname);
  const { projects, projectsLoading, activeProject, setActiveProjectId, setProjectDialogOpen } =
    useWorkspace();
  const { data: notifications = [] } = useNotifications();
  const unread = notifications.filter((n) => !n.readAt).length;

  function openProject(id: string) {
    setActiveProjectId(id);
    // Projects are shown on the board and list views
    if (page !== "board" && page !== "list") router.push(teamHref(activeTeam.id));
  }

  return (
    <aside className="flex w-full shrink-0 flex-col gap-6 border-b border-sidebar-border bg-sidebar p-4 text-sidebar-foreground md:w-62 md:border-r md:border-b-0">
      <div className="flex flex-col gap-3">
        <Link
          href={teamHref(activeTeam.id)}
          className="self-start rounded-lg px-2 py-2"
          aria-label="TaskRail home"
        >
          <Logo size="md" />
        </Link>
        <TeamSwitcher />
      </div>

      <nav aria-label="Main">
        <ul className="flex flex-col gap-1">
          {nav.map(({ page: target, label, icon: Icon }) => {
            const href = teamHref(activeTeam.id, target);
            const active = page === target;
            return (
              <li key={target}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    itemClass,
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon aria-hidden className="size-[18px]" strokeWidth={1.8} />
                  <span className="flex-1">{label}</span>
                  {target === "notifications" && unread > 0 && (
                    <span className="rounded-full bg-foreground px-2 text-xs font-medium text-background">
                      {unread}
                      <span className="sr-only"> unread</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <section aria-labelledby="projects-label" className="flex flex-col gap-1">
        <div className="flex min-h-11 items-center justify-between pl-3">
          <h2
            id="projects-label"
            className="text-xs font-medium tracking-[0.04em] text-muted-foreground uppercase"
          >
            Projects
          </h2>
          {/* Only admins and the owner create projects (the Task service checks it too) */}
          {canManage(role) && (
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label="New project"
              onClick={() => setProjectDialogOpen(true)}
            >
              <Plus aria-hidden className="size-4" strokeWidth={1.8} />
            </Button>
          )}
        </div>
        <ul className="flex flex-col gap-1">
          {projectsLoading &&
            [1, 2, 3].map((i) => (
              <li key={i}>
                <Skeleton className="h-11 w-full rounded-lg" />
              </li>
            ))}
          {!projectsLoading && projects.length === 0 && (
            <li className="px-3 py-2 text-xs text-muted-foreground">No projects yet.</li>
          )}
          {projects.map((project, index) => {
            const active = project.id === activeProject?.id;
            return (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={() => openProject(project.id)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    itemClass,
                    active
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span aria-hidden className={cn("size-2.5 rounded-[3px]", projectDot(index))} />
                  <span className="truncate">{project.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* mt-auto pins the profile to the bottom of the sidebar */}
      <div className="mt-auto border-t border-sidebar-border pt-4">
        <UserMenu />
      </div>
    </aside>
  );
}

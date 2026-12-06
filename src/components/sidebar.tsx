"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LayoutDashboard, List, Plus, Users, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserMenu } from "@/components/user-menu";
import { useWorkspace } from "@/components/workspace";
import { useNotifications } from "@/lib/queries";
import { cn, projectDot } from "@/lib/utils";

const nav: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Board", icon: LayoutDashboard },
  { href: "/list", label: "List", icon: List },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/team", label: "Team", icon: Users },
];

const itemClass =
  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium transition-colors hover:bg-accent";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { projects, projectsLoading, activeProject, setActiveProjectId, setProjectDialogOpen } =
    useWorkspace();
  const { data: notifications = [] } = useNotifications();
  const unread = notifications.filter((n) => !n.readAt).length;

  function openProject(id: string) {
    setActiveProjectId(id);
    // Projects are shown on the board and list views
    if (pathname !== "/" && pathname !== "/list") router.push("/");
  }

  return (
    <aside className="flex w-full shrink-0 flex-col gap-6 border-b border-sidebar-border bg-sidebar p-4 text-sidebar-foreground md:w-62 md:border-r md:border-b-0">
      <Link href="/" className="rounded-lg px-2 py-2" aria-label="TaskRail home">
        <Logo size="md" />
      </Link>

      <nav aria-label="Main">
        <ul className="flex flex-col gap-1">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <li key={href}>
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
                  {href === "/notifications" && unread > 0 && (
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
        <div className="flex items-center justify-between pl-3">
          <h2
            id="projects-label"
            className="text-xs font-medium tracking-[0.04em] text-muted-foreground uppercase"
          >
            Projects
          </h2>
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="New project"
            onClick={() => setProjectDialogOpen(true)}
          >
            <Plus aria-hidden className="size-4" strokeWidth={1.8} />
          </Button>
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

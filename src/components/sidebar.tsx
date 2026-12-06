"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LayoutDashboard, List, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { UserMenu } from "@/components/user-menu";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/types";

const nav: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Board", icon: LayoutDashboard },
  { href: "/list", label: "List", icon: List },
  { href: "/notifications", label: "Notifications", icon: Bell },
];

const projectDot: Record<Project["color"], string> = {
  teal: "bg-project-teal",
  purple: "bg-project-purple",
  amber: "bg-project-amber",
};

const itemClass =
  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors hover:bg-accent";

export function Sidebar({
  projects,
  activeProjectId,
  unread,
  user,
}: {
  projects: Project[];
  activeProjectId: string;
  unread: number;
  user: { name: string; team: string };
}) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col gap-6 border-b border-sidebar-border bg-sidebar p-4 text-sidebar-foreground md:w-62 md:border-r md:border-b-0">
      <Link href="/" className="rounded-lg px-2 py-2" aria-label="TaskRail home">
        <Logo />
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
                  {label === "Notifications" && unread > 0 && (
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
        <h2
          id="projects-label"
          className="px-3 pb-1 text-xs font-medium tracking-[0.04em] text-muted-foreground uppercase"
        >
          Projects
        </h2>
        <ul className="flex flex-col gap-1">
          {projects.map((project) => {
            const active = project.id === activeProjectId;
            return (
              <li key={project.id}>
                <Link
                  href="/"
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    itemClass,
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn("size-2.5 rounded-[3px]", projectDot[project.color])}
                  />
                  {project.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* mt-auto pins the profile to the bottom of the sidebar */}
      <div className="mt-auto border-t border-sidebar-border pt-4">
        <UserMenu name={user.name} team={user.team} />
      </div>
    </aside>
  );
}

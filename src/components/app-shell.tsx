import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { currentUser, projects, unreadNotifications } from "@/lib/mock-data";

/** Sidebar + header + content. Wrapping row: the sidebar stacks above content on phones. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const activeProject = projects[0];

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <Sidebar
        projects={projects}
        activeProjectId={activeProject.id}
        unread={unreadNotifications}
        user={currentUser}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={activeProject.name} team={currentUser.team} />
        <main className="flex-1 p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}

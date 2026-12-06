"use client";

import { Header } from "@/components/header";
import { ProjectDialog } from "@/components/project-dialog";
import { RequireAuth } from "@/components/require-auth";
import { Sidebar } from "@/components/sidebar";
import { TaskDialog } from "@/components/task-dialog";
import { WorkspaceProvider } from "@/components/workspace";

/** Sidebar + header + content. On phones the sidebar stacks above the content. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <WorkspaceProvider>
        <div className="flex flex-1 flex-col md:flex-row">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header />
            <main className="flex-1 p-6 md:p-8">{children}</main>
          </div>
        </div>
        <TaskDialog />
        <ProjectDialog />
      </WorkspaceProvider>
    </RequireAuth>
  );
}

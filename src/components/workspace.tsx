"use client";

// UI state shared across the app shell: which project is open, the search box,
// and which dialog is showing. Server data lives in TanStack Query, not here.
import { createContext, useContext, useState } from "react";
import { useMe, useProjects } from "@/lib/queries";
import type { Me, Project, TaskStatus } from "@/lib/types";

type TaskDialog = { mode: "create"; status: TaskStatus } | { mode: "edit"; taskId: string } | null;

interface Workspace {
  me: Me | undefined;
  projects: Project[];
  projectsLoading: boolean;
  activeProject: Project | undefined;
  setActiveProjectId: (id: string) => void;
  search: string;
  setSearch: (value: string) => void;
  taskDialog: TaskDialog;
  setTaskDialog: (dialog: TaskDialog) => void;
  projectDialogOpen: boolean;
  setProjectDialogOpen: (open: boolean) => void;
}

const WorkspaceContext = createContext<Workspace | null>(null);
const PROJECT_KEY = "taskrail.activeProject";

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { data: me } = useMe();
  const { data: projects = [], isPending: projectsLoading } = useProjects();
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    typeof window === "undefined" ? null : localStorage.getItem(PROJECT_KEY),
  );
  const [search, setSearch] = useState("");
  const [taskDialog, setTaskDialog] = useState<TaskDialog>(null);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);

  // Fall back to the first project if the remembered one is gone.
  const activeProject = projects.find((p) => p.id === selectedId) ?? projects[0];

  function setActiveProjectId(id: string) {
    localStorage.setItem(PROJECT_KEY, id);
    setSelectedId(id);
  }

  return (
    <WorkspaceContext.Provider
      value={{
        me,
        projects,
        projectsLoading,
        activeProject,
        setActiveProjectId,
        search,
        setSearch,
        taskDialog,
        setTaskDialog,
        projectDialogOpen,
        setProjectDialogOpen,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return ctx;
}

// Shapes returned by the backend services (see API.md at the repo root). Mirrors the Prisma schemas.

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";
export type TeamRole = "ADMIN" | "MEMBER";

// ---- User service ----
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface TeamSummary {
  id: string;
  name: string;
  role: TeamRole; // the current user's role in this team
}

export interface Me extends User {
  teams: TeamSummary[];
}

export interface TeamMember extends User {
  role: TeamRole;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: User;
}

// ---- Task service ----
export interface Project {
  id: string;
  name: string;
  teamId: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  position: number; // order inside its column, ascending (fractional, see API.md)
  dueDate: string | null; // ISO date-time
  assigneeId: string | null;
  createdById: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  position?: number;
  dueDate?: string | null;
  assigneeId?: string | null;
}

// ---- Notification service ----
export interface Notification {
  id: string;
  userId: string;
  type: string; // TASK_ASSIGNED, TASK_COMPLETED, ...
  message: string;
  readAt: string | null;
  createdAt: string;
}

/** Everything the UI needs from the backend. Implemented by http.ts (real) and mock.ts (demo). */
export interface Api {
  register(input: { name: string; email: string; password: string }): Promise<AuthResponse>;
  login(input: { email: string; password: string }): Promise<AuthResponse>;
  me(): Promise<Me>;

  teams(): Promise<TeamSummary[]>;
  createTeam(input: { name: string }): Promise<TeamSummary>;

  teamMembers(teamId: string): Promise<TeamMember[]>;
  addTeamMember(teamId: string, input: { email: string; role: TeamRole }): Promise<TeamMember>;
  removeTeamMember(teamId: string, userId: string): Promise<void>;

  projects(teamId: string): Promise<Project[]>;
  createProject(input: { name: string; teamId: string }): Promise<Project>;
  deleteProject(id: string): Promise<void>;

  tasks(projectId: string): Promise<Task[]>;
  createTask(projectId: string, input: TaskInput): Promise<Task>;
  updateTask(id: string, input: Partial<TaskInput>): Promise<Task>;
  deleteTask(id: string): Promise<void>;

  notifications(): Promise<Notification[]>;
  markNotificationRead(id: string): Promise<Notification>;
  markAllNotificationsRead(): Promise<void>;
  deleteNotification(id: string): Promise<void>;
  clearNotifications(): Promise<void>;
}

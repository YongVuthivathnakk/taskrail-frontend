// Shapes returned by the backend services (see API.md at the repo root). Mirrors the Prisma schemas.

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";
/** OWNER: one per team, can transfer ownership and delete the team. ADMIN: manages members and
 * projects. MEMBER: works on tasks. A user has one role per team. */
export type TeamRole = "OWNER" | "ADMIN" | "MEMBER";
/** Roles that can be given out; OWNER only moves by transferring ownership. */
export type AssignableRole = Exclude<TeamRole, "OWNER">;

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
  isDefault: boolean; // the "My team" created on signup; cannot be deleted
}

export interface Me extends User {
  teams: TeamSummary[];
}

export interface TeamMember extends User {
  role: TeamRole;
}

/** Login / verify-email answer. The refresh token is not here: it arrives as an httpOnly cookie. */
export interface AuthResponse {
  accessToken: string;
  user: User;
}

/** Register does not sign in: a 6-digit code is emailed, then `verifyEmail` signs in. */
export interface RegisterResponse {
  email: string;
  verificationRequired: true;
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
  register(input: { name: string; email: string; password: string }): Promise<RegisterResponse>;
  /** 403 "Email not verified" if the account is not verified yet (a new code is emailed). */
  login(input: { email: string; password: string }): Promise<AuthResponse>;
  /** The emailed code: signs in like login. 400 if wrong or expired. */
  verifyEmail(input: { email: string; code: string }): Promise<AuthResponse>;
  /** Emails a new code (at most once per 60 s). Always succeeds, even for an unknown email. */
  resendCode(input: { email: string }): Promise<void>;
  /** After a reload: true if there is still a session (gets a new access token from the cookie). */
  restoreSession(): Promise<boolean>;
  /** Ends the session (clears the refresh cookie) and forgets the access token. */
  logout(): Promise<void>;
  me(): Promise<Me>;

  teams(): Promise<TeamSummary[]>;
  createTeam(input: { name: string }): Promise<TeamSummary>;
  renameTeam(teamId: string, input: { name: string }): Promise<TeamSummary>;
  /** OWNER only, and the new owner must be a member. The old owner becomes ADMIN. */
  transferOwnership(teamId: string, input: { newOwnerId: string }): Promise<void>;
  /** OWNER only. confirmName must equal the team name. The default team cannot be deleted. */
  deleteTeam(teamId: string, input: { confirmName: string }): Promise<void>;

  teamMembers(teamId: string): Promise<TeamMember[]>;
  addTeamMember(
    teamId: string,
    input: { email: string; role: AssignableRole },
  ): Promise<TeamMember>;
  changeMemberRole(
    teamId: string,
    userId: string,
    input: { role: AssignableRole },
  ): Promise<TeamMember>;
  /** Removes a member (ADMIN/OWNER), or leaves the team when userId is the caller. */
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

// Team endpoints of the demo backend. Same rules as the User service:
// OWNER (one per team) > ADMIN (members, projects) > MEMBER (tasks). Non-members get 404.
import type { Api, TeamMember, TeamRole, TeamSummary } from "@/lib/types";
import { ApiError } from "./http";
import { currentUserId, id, MANAGERS, requireRole, roleIn, teamsOf, tx, type Db } from "./mock-db";

const ROLE_ORDER: Record<TeamRole, number> = { OWNER: 0, ADMIN: 1, MEMBER: 2 };

function member(db: Db, teamId: string, userId: string) {
  const m = db.members.find((x) => x.teamId === teamId && x.userId === userId);
  if (!m) throw new ApiError(404, "Not a member of this team");
  return m;
}

function toMember(db: Db, m: Db["members"][number]): TeamMember {
  return { ...db.users.find((u) => u.id === m.userId)!, role: m.role };
}

type TeamsApi = Pick<
  Api,
  | "teams"
  | "createTeam"
  | "renameTeam"
  | "transferOwnership"
  | "deleteTeam"
  | "teamMembers"
  | "addTeamMember"
  | "changeMemberRole"
  | "removeTeamMember"
>;

export const mockTeamsApi: TeamsApi = {
  teams: () => tx((db) => teamsOf(db, currentUserId(db))),

  createTeam: ({ name }) =>
    tx((db): TeamSummary => {
      const userId = currentUserId(db);
      const team = { id: id(), name, isDefault: false, deletedAt: null };
      db.teams.push(team);
      db.members.push({ teamId: team.id, userId, role: "OWNER" }); // the creator is the owner
      return { id: team.id, name, role: "OWNER", isDefault: false };
    }),

  renameTeam: (teamId, { name }) =>
    tx((db): TeamSummary => {
      const role = requireRole(db, teamId, currentUserId(db), MANAGERS);
      const team = db.teams.find((t) => t.id === teamId)!;
      team.name = name;
      return { id: team.id, name, role, isDefault: team.isDefault };
    }),

  transferOwnership: (teamId, { newOwnerId }) =>
    tx((db) => {
      const me = currentUserId(db);
      requireRole(db, teamId, me, ["OWNER"]);
      if (newOwnerId === me) throw new ApiError(400, "You already own this team");
      const target = member(db, teamId, newOwnerId);
      // Both changes happen together (the User service does this in one transaction).
      member(db, teamId, me).role = "ADMIN";
      target.role = "OWNER";
    }),

  deleteTeam: (teamId, { confirmName }) =>
    tx((db) => {
      requireRole(db, teamId, currentUserId(db), ["OWNER"]);
      const team = db.teams.find((t) => t.id === teamId)!;
      if (team.isDefault) throw new ApiError(400, "Your default team cannot be deleted");
      if (confirmName !== team.name)
        throw new ApiError(400, "Type the team name exactly to confirm");
      team.deletedAt = new Date().toISOString();
      // What task-service does on the cleanup call: the team's projects and tasks go.
      const projectIds = new Set(db.projects.filter((p) => p.teamId === teamId).map((p) => p.id));
      db.projects = db.projects.filter((p) => !projectIds.has(p.id));
      db.tasks = db.tasks.filter((t) => !projectIds.has(t.projectId));
    }),

  teamMembers: (teamId) =>
    tx((db): TeamMember[] => {
      roleIn(db, teamId, currentUserId(db));
      return db.members
        .filter((m) => m.teamId === teamId)
        .map((m) => toMember(db, m))
        .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || a.name.localeCompare(b.name));
    }),

  addTeamMember: (teamId, { email, role }) =>
    tx((db): TeamMember => {
      requireRole(db, teamId, currentUserId(db), MANAGERS);
      const user = db.users.find((u) => u.email === email.toLowerCase());
      if (!user) throw new ApiError(404, "No user with that email. Ask them to register first.");
      if (db.members.some((m) => m.teamId === teamId && m.userId === user.id))
        throw new ApiError(409, "Already a member of this team");
      db.members.push({ teamId, userId: user.id, role });
      return { ...user, role };
    }),

  changeMemberRole: (teamId, userId, { role }) =>
    tx((db): TeamMember => {
      requireRole(db, teamId, currentUserId(db), ["OWNER"]);
      const target = member(db, teamId, userId);
      if (target.role === "OWNER")
        throw new ApiError(403, "The owner's role cannot be changed. Transfer ownership instead.");
      target.role = role;
      return toMember(db, target);
    }),

  removeTeamMember: (teamId, userId) =>
    tx((db) => {
      const me = currentUserId(db);
      const myRole = roleIn(db, teamId, me);
      const leaving = userId === me;
      if (!leaving && myRole === "MEMBER")
        throw new ApiError(403, "Only admins can remove members");
      const target = member(db, teamId, userId);
      if (target.role === "OWNER")
        throw new ApiError(
          403,
          leaving
            ? "The owner cannot leave. Transfer ownership first."
            : "The owner cannot be removed",
        );
      db.members = db.members.filter((m) => m !== target);
      // What task-service does on the unassign call.
      const projectIds = new Set(db.projects.filter((p) => p.teamId === teamId).map((p) => p.id));
      db.tasks.forEach((t) => {
        if (projectIds.has(t.projectId) && t.assigneeId === userId) t.assigneeId = null;
      });
    }),
};

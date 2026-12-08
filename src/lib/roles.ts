// What each team role may do in the UI. Only a hint: the services check the role on every request.
import type { TeamRole } from "@/lib/types";

export const ROLE_LABEL: Record<TeamRole, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MEMBER: "Member",
};

/** ADMIN and OWNER: rename the team, add/remove members, create/delete projects. */
export const canManage = (role: TeamRole) => role === "OWNER" || role === "ADMIN";

/** OWNER only: change roles, transfer ownership, delete the team. */
export const isOwner = (role: TeamRole) => role === "OWNER";

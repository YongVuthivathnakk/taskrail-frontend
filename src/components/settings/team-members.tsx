"use client";

import { useState } from "react";
import { UserMinus } from "lucide-react";
import { AssigneeChip } from "@/components/assignee-chip";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { AddMemberForm } from "@/components/settings/add-member-form";
import { LeaveTeam } from "@/components/settings/leave-team";
import { useTeam } from "@/components/team-provider";
import { useWorkspace } from "@/components/workspace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { canManage, isOwner, ROLE_LABEL } from "@/lib/roles";
import { useChangeRole, useRemoveMember, useTeamMembers } from "@/lib/team-queries";
import type { AssignableRole, TeamMember } from "@/lib/types";

/**
 * Members tab. Everyone sees the list. ADMIN/OWNER add and remove members (never the owner);
 * only the OWNER changes roles. The owner's row is fixed.
 */
export function TeamMembers() {
  const { activeTeam, role } = useTeam();
  const { me } = useWorkspace();
  const { data: members = [], isPending } = useTeamMembers(activeTeam.id);
  const changeRole = useChangeRole(activeTeam.id);
  const removeMember = useRemoveMember(activeTeam.id);
  const [removing, setRemoving] = useState<TeamMember | null>(null);

  return (
    <div className="flex flex-col gap-6">
      {/* Wide table scrolls in its own box on phones */}
      <div className="overflow-x-auto rounded-card border bg-card">
        <table className="w-full min-w-140 text-left text-sm">
          <caption className="sr-only">Members of {activeTeam.name}</caption>
          <thead className="border-b text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Name
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Email
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Role
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {isPending && (
              <tr>
                <td colSpan={4} className="p-4">
                  <Skeleton className="h-10 w-full" />
                </td>
              </tr>
            )}
            {members.map((m) => {
              const isMe = m.id === me?.id;
              const fixed = m.role === "OWNER";
              return (
                <tr key={m.id} className="border-b last:border-b-0">
                  <td className="px-4 py-2">
                    <span className="flex items-center gap-2">
                      <AssigneeChip name={m.name} />
                      <span className="font-medium">
                        {m.name}
                        {isMe && <span className="text-muted-foreground"> (you)</span>}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">{m.email}</td>
                  <td className="px-4 py-2">
                    {isOwner(role) && !fixed ? (
                      <Select
                        value={m.role}
                        onValueChange={(value) =>
                          changeRole.mutate({ userId: m.id, role: value as AssignableRole })
                        }
                      >
                        <SelectTrigger className="w-32" aria-label={`Role of ${m.name}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MEMBER">Member</SelectItem>
                          <SelectItem value="ADMIN">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge variant={fixed ? "default" : "secondary"} className="rounded-full">
                        {ROLE_LABEL[m.role]}
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {canManage(role) && !fixed && !isMe && (
                      <Button
                        variant="ghost"
                        size="icon-lg"
                        aria-label={`Remove ${m.name}`}
                        onClick={() => setRemoving(m)}
                      >
                        <UserMinus aria-hidden className="size-4" strokeWidth={1.8} />
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {canManage(role) && <AddMemberForm />}
      <LeaveTeam />

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`Remove ${removing?.name}?`}
        description="They lose access to this team's projects and are unassigned from its tasks."
        confirmLabel="Remove member"
        onConfirm={() => removing && removeMember.mutate(removing.id)}
      />
    </div>
  );
}

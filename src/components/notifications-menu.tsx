"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DeleteNotificationButton } from "@/components/delete-notification-button";
import { useTeam } from "@/components/team-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useClearNotifications,
  useDeleteNotification,
  useMarkAllRead,
  useMarkRead,
  useNotifications,
} from "@/lib/queries";
import { teamHref } from "@/lib/active-team";
import { cn, timeAgo } from "@/lib/utils";

/** Bell in the header: unread count, latest notifications, mark as read. */
export function NotificationsMenu() {
  const { activeTeam } = useTeam();
  const { data: notifications = [] } = useNotifications();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();
  const clearAll = useClearNotifications();
  const deleteOne = useDeleteNotification();
  const [confirmClear, setConfirmClear] = useState(false);
  const unread = notifications.filter((n) => !n.readAt).length;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-lg"
            className="relative"
            aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          >
            <Bell aria-hidden className="size-[18px]" strokeWidth={1.8} />
            {unread > 0 && (
              <span
                aria-hidden
                className="absolute top-1.5 right-1.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-4 font-semibold text-primary-foreground"
              >
                {unread}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <div className="flex items-center justify-between">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                className="rounded-md px-2 py-1 text-xs font-medium text-primary hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>
          <DropdownMenuSeparator />
          {notifications.length === 0 && (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              You are all caught up.
            </p>
          )}
          {notifications.slice(0, 6).map((n) => (
            // The X sits beside the menu item (not inside it), so clicking it doesn't mark as read.
            <div key={n.id} className="group relative">
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault();
                  if (!n.readAt) markRead.mutate(n.id);
                }}
                className="items-start gap-3 py-2 pr-10"
              >
                <span
                  aria-hidden
                  className={cn("mt-1.5 size-2 shrink-0 rounded-full", !n.readAt && "bg-primary")}
                />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className={cn("text-sm", !n.readAt && "font-medium")}>{n.message}</span>
                  <span className="text-xs text-muted-foreground">
                    {timeAgo(n.createdAt)}
                    {!n.readAt && <span className="sr-only">, unread</span>}
                  </span>
                </span>
              </DropdownMenuItem>
              <DeleteNotificationButton
                message={n.message}
                onDelete={() => deleteOne.mutate(n.id)}
                className="top-1.5 right-1.5"
              />
            </div>
          ))}
          <DropdownMenuSeparator />
          <div className="grid grid-cols-2 gap-1">
            <DropdownMenuItem asChild className="justify-center font-medium text-primary">
              <Link href={teamHref(activeTeam.id, "notifications")}>View all</Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={notifications.length === 0}
              onSelect={() => setConfirmClear(true)}
              className="justify-center font-medium"
            >
              Clear all
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Outside the menu, so it stays open after the menu closes */}
      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Clear all notifications?"
        description="This deletes all of your notifications, read and unread. This cannot be undone."
        confirmLabel="Clear all"
        onConfirm={() => clearAll.mutate()}
      />
    </>
  );
}

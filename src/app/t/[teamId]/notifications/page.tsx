"use client";

import { useState } from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DeleteNotificationButton } from "@/components/delete-notification-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useClearNotifications,
  useDeleteNotification,
  useMarkAllRead,
  useMarkRead,
  useNotifications,
} from "@/lib/queries";
import { cn, timeAgo } from "@/lib/utils";

export default function NotificationsPage() {
  const { data: notifications = [], isPending } = useNotifications();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();
  const clearAll = useClearNotifications();
  const deleteOne = useDeleteNotification();
  const [confirmClear, setConfirmClear] = useState(false);
  const unread = notifications.filter((n) => !n.readAt).length;

  if (isPending) return <Skeleton className="mx-auto h-64 w-full max-w-2xl rounded-card" />;

  if (notifications.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-card border bg-card p-10 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
          <Bell aria-hidden className="size-5" strokeWidth={1.8} />
        </span>
        <h2 className="text-base font-semibold">No notifications yet</h2>
        <p className="text-muted-foreground">
          You will see updates here when tasks are assigned to you or completed.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {unread ? `${unread} unread` : "All caught up"}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={!unread} onClick={() => markAllRead.mutate()}>
            <CheckCheck aria-hidden strokeWidth={1.8} />
            Mark all as read
          </Button>
          <Button variant="destructive" onClick={() => setConfirmClear(true)}>
            <Trash2 aria-hidden strokeWidth={1.8} />
            Clear all
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Clear all notifications?"
        description={`This deletes all ${notifications.length} notifications, read and unread. This cannot be undone.`}
        confirmLabel="Clear all"
        onConfirm={() => clearAll.mutate()}
      />

      <ul className="overflow-hidden rounded-card border bg-card">
        {notifications.map((n) => (
          <li
            key={n.id}
            className="group relative flex items-start gap-3 border-b py-3 pr-12 pl-4 transition-colors last:border-b-0 hover:bg-accent/50"
          >
            <span
              aria-hidden
              className={cn("mt-2 size-2 shrink-0 rounded-full", !n.readAt && "bg-primary")}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className={cn(!n.readAt && "font-medium")}>{n.message}</p>
              <p className="text-xs text-muted-foreground">
                {timeAgo(n.createdAt)}
                {!n.readAt && <span className="sr-only">, unread</span>}
              </p>
            </div>
            {!n.readAt && (
              <Button variant="ghost" onClick={() => markRead.mutate(n.id)}>
                Mark read
              </Button>
            )}
            <DeleteNotificationButton message={n.message} onDelete={() => deleteOne.mutate(n.id)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

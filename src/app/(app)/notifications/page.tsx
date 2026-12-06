import { Bell } from "lucide-react";

export default function NotificationsPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-card border bg-card p-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary-dark">
        <Bell aria-hidden className="size-5" strokeWidth={1.8} />
      </span>
      <h2 className="text-base font-semibold">No notifications yet</h2>
      <p className="text-muted-foreground">
        You will see updates here when tasks are assigned to you or change status.
      </p>
    </div>
  );
}

"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Small X pinned to the top right of a notification. Hidden until the row is hovered
 * (the row needs the `group` class); always visible on keyboard focus and on touch
 * screens, where there is no hover.
 */
export function DeleteNotificationButton({
  message,
  onDelete,
  className,
}: {
  message: string;
  onDelete: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onDelete}
      aria-label={`Delete notification: ${message}`}
      className={cn(
        "absolute top-2 right-2 z-10 flex size-7 items-center justify-center rounded-md text-muted-foreground transition-opacity hover:bg-accent hover:text-foreground",
        "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100",
        // invisible padding so the tap target is 44px even though the icon is small
        "after:absolute after:-inset-2",
        className,
      )}
    >
      <X aria-hidden className="size-4" strokeWidth={1.8} />
    </button>
  );
}

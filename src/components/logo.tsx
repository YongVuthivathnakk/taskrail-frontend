import { cn } from "@/lib/utils";

/** The "rail" bar + wordmark. `tone="brand"` is for the dark sign-in panel. */
export function Logo({
  size = "sm",
  tone = "default",
}: {
  size?: "sm" | "lg";
  tone?: "default" | "brand";
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden
        className={cn(
          "h-3 w-[30px] rounded-[6px]",
          tone === "brand" ? "bg-brand-bar" : "bg-primary",
        )}
      />
      <span
        className={cn(
          "font-semibold tracking-[-0.02em]",
          size === "lg" ? "text-[22px]" : "text-xl",
          tone === "brand" && "text-brand-foreground",
        )}
      >
        TaskRail
      </span>
    </span>
  );
}

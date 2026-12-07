import { cn } from "@/lib/utils";

const sizes = {
  sm: "text-base", // 16px
  md: "text-xl", // 20px, sidebar
  lg: "text-[34px]", // sign-in panel
};

/**
 * Two-tone TaskRail wordmark: "Task" in the text colour, "Rail" in the brand blue.
 * Real text (selectable), no icon. `theme="dark"` is for surfaces that are always dark,
 * such as the sign-in brand panel; in the app's dark mode the light theme adapts by itself.
 */
export function Logo({
  size = "md",
  theme = "light",
  className,
}: {
  size?: keyof typeof sizes;
  theme?: "light" | "dark";
  className?: string;
}) {
  const dark = theme === "dark";
  return (
    <span
      aria-label="TaskRail"
      className={cn("leading-none font-semibold tracking-[-0.03em]", sizes[size], className)}
    >
      <span className={dark ? "text-brand-foreground" : "text-foreground"}>Task</span>
      <span className={dark ? "text-brand-accent" : "text-primary"}>Rail</span>
    </span>
  );
}

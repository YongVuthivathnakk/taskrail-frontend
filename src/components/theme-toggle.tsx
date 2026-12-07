"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon-lg"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Toggle dark mode"
    >
      {/* CSS picks the icon, so server and client render the same markup */}
      <Moon aria-hidden className="size-[18px] dark:hidden" strokeWidth={1.8} />
      <Sun aria-hidden className="hidden size-[18px] dark:block" strokeWidth={1.8} />
    </Button>
  );
}

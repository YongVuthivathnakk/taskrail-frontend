"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Toggles the `dark` class on <html> and remembers the choice. */
export function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }

  return (
    <Button variant="ghost" size="icon-lg" onClick={toggle} aria-label="Toggle dark mode">
      {/* CSS picks the icon, so server and client render the same markup */}
      <Moon aria-hidden className="size-[18px] dark:hidden" strokeWidth={1.8} />
      <Sun aria-hidden className="hidden size-[18px] dark:block" strokeWidth={1.8} />
    </Button>
  );
}

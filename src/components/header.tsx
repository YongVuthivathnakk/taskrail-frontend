"use client";

import { Plus, Search } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Header({ title, team }: { title: string; team: string }) {
  return (
    <header className="flex flex-wrap items-center gap-4 border-b bg-card px-6 py-4 md:px-8">
      <div className="mr-auto min-w-0">
        <p className="text-xs text-muted-foreground">{team}</p>
        <h1 className="truncate text-[22px] font-semibold tracking-[-0.02em]">{title}</h1>
      </div>

      <div className="relative w-full sm:w-70">
        <label htmlFor="search" className="sr-only">
          Search tasks
        </label>
        <Search
          aria-hidden
          strokeWidth={1.8}
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input id="search" type="search" placeholder="Search tasks" className="pl-9" />
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Button>
          <Plus aria-hidden strokeWidth={1.8} />
          New task
        </Button>
      </div>
    </header>
  );
}

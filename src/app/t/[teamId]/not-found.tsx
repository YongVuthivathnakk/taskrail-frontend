"use client";

import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { useTeam } from "@/components/team-provider";
import { Button } from "@/components/ui/button";
import { teamHref } from "@/lib/active-team";

/** 404 inside the app shell: the sidebar and header stay, only the content area changes. */
export default function TeamNotFound() {
  const { activeTeam } = useTeam();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-card border bg-card p-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
        <FileQuestion aria-hidden className="size-5" strokeWidth={1.8} />
      </span>
      <h2 className="text-base font-semibold">Page not found</h2>
      <p className="text-muted-foreground">
        This page doesn&apos;t exist in {activeTeam.name}. It may have been moved or the link is
        wrong.
      </p>
      <Button asChild>
        <Link href={teamHref(activeTeam.id)}>Back to the board</Link>
      </Button>
    </div>
  );
}

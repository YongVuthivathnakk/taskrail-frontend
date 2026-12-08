"use client"; // error boundaries must be Client Components

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

/** A crash in a page shows here, inside the app shell, instead of taking down the whole app. */
export default function TeamError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-card border bg-card p-10 text-center"
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <TriangleAlert aria-hidden className="size-5" strokeWidth={1.8} />
      </span>
      <h2 className="text-base font-semibold">Something went wrong</h2>
      <p className="text-muted-foreground">
        This page hit an error. Your data is safe; try loading it again.
      </p>
      <Button onClick={retry}>Try again</Button>
    </div>
  );
}

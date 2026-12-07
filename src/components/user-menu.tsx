"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronsUpDown, LogOut, RotateCcw } from "lucide-react";
import { useWorkspace } from "@/components/workspace";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { api, USE_MOCK } from "@/lib/api";
import { resetMockData } from "@/lib/api/mock";
import { initials } from "@/lib/utils";

/** Account button at the bottom of the sidebar; the menu opens upward. */
export function UserMenu() {
  const { me } = useWorkspace();
  const router = useRouter();
  const queryClient = useQueryClient();

  async function signOut() {
    await api.logout(); // clears the refresh cookie and the access token
    queryClient.clear();
    router.replace("/login");
  }

  function resetDemo() {
    resetMockData();
    queryClient.invalidateQueries();
  }

  if (!me) return <Skeleton className="h-13 w-full rounded-lg" />;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Account menu for ${me.name}`}
          className="flex min-h-11 w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-accent data-[state=open]:bg-accent"
        >
          <Avatar className="size-9">
            <AvatarFallback className="bg-primary-dark text-sm font-semibold text-brand-foreground">
              {initials(me.name)}
            </AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">{me.name}</span>
            <span className="truncate text-xs text-muted-foreground">{me.email}</span>
          </span>
          <ChevronsUpDown aria-hidden className="size-4 text-muted-foreground" strokeWidth={1.8} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="start"
        className="w-(--radix-dropdown-menu-trigger-width) min-w-52"
      >
        <DropdownMenuLabel className="flex flex-col">
          <span>{me.name}</span>
          <span className="text-xs font-normal text-muted-foreground">
            {me.teams.map((t) => `${t.name} (${t.role.toLowerCase()})`).join(", ")}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {USE_MOCK && (
          <DropdownMenuItem onSelect={resetDemo}>
            <RotateCcw aria-hidden /> Reset demo data
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={signOut}>
          <LogOut aria-hidden /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

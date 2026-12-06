"use client";

// Team switcher at the top of the sidebar. A small hand-rolled popover with listbox semantics:
// arrow keys / Home / End move, Enter or Space picks, Esc or an outside click closes, and focus
// goes back to the trigger. "Create team" sits below the list and is reachable with the arrows too.
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { CreateTeamDialog } from "@/components/create-team-dialog";
import { useTeam } from "@/components/team-provider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ROLE_LABEL } from "@/lib/roles";
import type { TeamRole } from "@/lib/types";
import { cn } from "@/lib/utils";

/** 28px rounded square with the team's first letter. */
export function TeamInitial({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-semibold text-primary-soft-foreground",
        className,
      )}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

function RoleBadge({ role }: { role: TeamRole }) {
  return (
    <span className="shrink-0 rounded-full border px-1.5 text-[11px] leading-4 font-medium text-muted-foreground">
      {ROLE_LABEL[role]}
    </span>
  );
}

const rowClass =
  "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-2 text-left text-sm outline-none data-[highlighted=true]:bg-accent";

export function TeamSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const { teams, activeTeam, switchTeam } = useTeam();
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const rowRefs = useRef<(HTMLElement | null)[]>([]);
  const listId = useId();
  const labelId = useId();
  const createIndex = teams.length; // rows: every team, then "Create team"
  const rowCount = teams.length + 1;

  // Keep DOM focus on the highlighted row while the menu is open.
  useEffect(() => {
    if (open) rowRefs.current[highlighted]?.focus();
  }, [open, highlighted]);

  // Close on a click outside the switcher.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function openAt(index: number) {
    setHighlighted(index);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function choose(index: number) {
    close();
    if (index === createIndex) return setCreateOpen(true);
    const team = teams[index];
    if (team && team.id !== activeTeam.id) switchTeam(team.id);
  }

  const activeIndex = Math.max(
    0,
    teams.findIndex((t) => t.id === activeTeam.id),
  );

  function onTriggerKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openAt(e.key === "ArrowDown" ? activeIndex : createIndex);
    }
  }

  function onMenuKeyDown(e: React.KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowDown: (highlighted + 1) % rowCount,
      ArrowUp: (highlighted - 1 + rowCount) % rowCount,
      Home: 0,
      End: rowCount - 1,
    };
    if (e.key in moves) {
      e.preventDefault();
      setHighlighted(moves[e.key]);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(highlighted);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      setOpen(false); // let focus move on as usual
    }
  }

  const trigger = (
    <button
      ref={triggerRef}
      type="button"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={open ? listId : undefined}
      aria-label={`Team: ${activeTeam.name}, ${activeTeam.role.toLowerCase()}. Switch team`}
      onClick={() => (open ? setOpen(false) : openAt(activeIndex))}
      onKeyDown={onTriggerKeyDown}
      className={cn(
        "flex min-h-11 items-center gap-2.5 rounded-lg text-left transition-colors hover:bg-accent aria-expanded:bg-accent",
        collapsed ? "w-11 justify-center" : "w-full px-2",
      )}
    >
      <TeamInitial name={activeTeam.name} />
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{activeTeam.name}</span>
          <RoleBadge role={activeTeam.role} />
          <ChevronsUpDown
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground"
            strokeWidth={1.8}
          />
        </>
      )}
    </button>
  );

  return (
    <div ref={rootRef} className="relative">
      {collapsed ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{trigger}</TooltipTrigger>
            <TooltipContent side="right">{activeTeam.name}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        trigger
      )}

      {open && (
        <div
          onKeyDown={onMenuKeyDown}
          className={cn(
            "absolute z-50 flex flex-col rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10",
            collapsed ? "top-0 left-full ml-2 w-64" : "inset-x-0 top-full mt-1",
          )}
        >
          <p
            id={labelId}
            className="px-2 pt-1.5 pb-1 text-xs font-medium tracking-[0.04em] text-muted-foreground uppercase"
          >
            Your teams
          </p>
          <ul id={listId} role="listbox" aria-labelledby={labelId} className="flex flex-col">
            {teams.map((team, i) => {
              const selected = team.id === activeTeam.id;
              return (
                <li
                  key={team.id}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  role="option"
                  aria-selected={selected}
                  tabIndex={-1}
                  data-highlighted={highlighted === i}
                  onClick={() => choose(i)}
                  onMouseMove={() => setHighlighted(i)}
                  className={rowClass}
                >
                  <TeamInitial name={team.name} />
                  <span className="min-w-0 flex-1 truncate font-medium">{team.name}</span>
                  <RoleBadge role={team.role} />
                  <Check
                    aria-hidden
                    strokeWidth={2}
                    className={cn("size-4 shrink-0 text-primary", !selected && "invisible")}
                  />
                </li>
              );
            })}
          </ul>
          <div role="separator" className="-mx-1 my-1 h-px bg-border" />
          <button
            ref={(el) => {
              rowRefs.current[createIndex] = el;
            }}
            type="button"
            tabIndex={-1}
            data-highlighted={highlighted === createIndex}
            onClick={() => choose(createIndex)}
            onMouseMove={() => setHighlighted(createIndex)}
            className={cn(
              rowClass,
              "text-muted-foreground data-[highlighted=true]:text-foreground",
            )}
          >
            <span className="flex size-7 items-center justify-center">
              <Plus aria-hidden className="size-4" strokeWidth={1.8} />
            </span>
            Create team
          </button>
        </div>
      )}

      <CreateTeamDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(team) => switchTeam(team.id)}
      />
    </div>
  );
}

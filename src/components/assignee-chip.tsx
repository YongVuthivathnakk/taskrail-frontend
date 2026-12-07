import { initials } from "@/lib/utils";

export function AssigneeChip({ name }: { name: string }) {
  return (
    <span
      title={name}
      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-semibold text-primary-soft-foreground"
    >
      <span aria-hidden>{initials(name)}</span>
      <span className="sr-only">Assigned to {name}</span>
    </span>
  );
}

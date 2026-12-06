import { Check } from "lucide-react";
import { Logo } from "@/components/logo";

const features = [
  "Kanban board with drag and drop",
  "Assign tasks across your team",
  "Get notified when work moves",
];

/** Sign-in / register: dark blue brand panel + form, in a wrapping row that stacks on phones. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-wrap">
      <section className="flex flex-[1_1_420px] flex-col justify-between gap-12 bg-brand p-8 text-brand-foreground md:p-12">
        <Logo size="lg" theme="dark" />
        <div className="flex max-w-md flex-col gap-5">
          <h1 className="text-[44px] leading-[1.1] font-semibold tracking-[-0.03em]">
            Plan work. Keep it on the rail.
          </h1>
          <p className="text-base text-brand-muted">
            A simple task board for small teams: projects, tasks and updates in one place.
          </p>
          <ul className="flex flex-col gap-3">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-3 text-brand-muted">
                <Check aria-hidden className="size-4 text-brand-accent" strokeWidth={2} />
                {feature}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-brand-muted">DevOps Project 2026</p>
      </section>

      <section className="flex flex-[1_1_420px] items-center justify-center p-6 md:p-12">
        {children}
      </section>
    </div>
  );
}

import { AppShell } from "@/components/app-shell";

/** Everything under /t/<teamId>/... shares the app shell and knows the active team from the URL. */
export default function TeamLayout({ children }: LayoutProps<"/t/[teamId]">) {
  return <AppShell>{children}</AppShell>;
}

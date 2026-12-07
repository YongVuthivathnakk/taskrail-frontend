"use client";

import { use } from "react";
import { usePathname, useRouter } from "next/navigation";
import { TeamGeneral } from "@/components/settings/team-general";
import { TeamMembers } from "@/components/settings/team-members";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Tab = "general" | "members";

/** /t/<teamId>/settings?tab=general|members */
export default function TeamSettingsPage({ searchParams }: PageProps<"/t/[teamId]/settings">) {
  const router = useRouter();
  const pathname = usePathname();
  const tab: Tab = use(searchParams).tab === "members" ? "members" : "general";

  return (
    <Tabs
      value={tab}
      // Keep the tab in the URL, so a refresh or a link opens the same tab.
      onValueChange={(value) => router.replace(`${pathname}?tab=${value}`, { scroll: false })}
      className="mx-auto w-full max-w-3xl"
    >
      <TabsList aria-label="Team settings">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="members">Members</TabsTrigger>
      </TabsList>
      <TabsContent value="general">
        <TeamGeneral />
      </TabsContent>
      <TabsContent value="members">
        <TeamMembers />
      </TabsContent>
    </Tabs>
  );
}

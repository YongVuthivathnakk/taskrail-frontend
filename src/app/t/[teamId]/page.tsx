import { redirect } from "next/navigation";

/** /t/<teamId> -> /t/<teamId>/board */
export default async function TeamIndexPage({ params }: PageProps<"/t/[teamId]">) {
  const { teamId } = await params;
  redirect(`/t/${encodeURIComponent(teamId)}/board`);
}

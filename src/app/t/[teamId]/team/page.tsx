import { redirect } from "next/navigation";

/** The old Team page now lives in Settings > Members. */
export default async function TeamPage({ params }: PageProps<"/t/[teamId]/team">) {
  const { teamId } = await params;
  redirect(`/t/${encodeURIComponent(teamId)}/settings?tab=members`);
}

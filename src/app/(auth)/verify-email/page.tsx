import type { Metadata } from "next";
import { VerifyEmailForm } from "@/components/verify-email-form";

export const metadata: Metadata = { title: "Verify your email · TaskRail" };

/** Opened after signup (or a sign-in with an unverified email): /verify-email?email=… */
export default async function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  const { email } = await searchParams;
  return <VerifyEmailForm email={typeof email === "string" ? email : ""} />;
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, setAccessToken, USE_MOCK } from "@/lib/api";

/** The server sends at most one code per minute; the button waits as long. */
const RESEND_WAIT_S = 60;

/** Enter the 6-digit code emailed at signup. The right code signs in, like the sign-in form. */
export function VerifyEmailForm({ email }: { email: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // A code was just sent (by register or sign-in), so "Resend" starts disabled.
  const [wait, setWait] = useState(RESEND_WAIT_S);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  if (!email) {
    return (
      <div className="flex w-full max-w-100 flex-col gap-3 rounded-panel border bg-card p-8">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Verify your email</h2>
        <p className="text-muted-foreground">
          This link is missing an email address.{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>{" "}
          to get a new code.
        </p>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.verifyEmail({ email, code });
      setAccessToken(res.accessToken);
      queryClient.clear(); // drop any previous user's cached data
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  async function resend() {
    setError(null);
    setCode("");
    setWait(RESEND_WAIT_S);
    try {
      await api.resendCode({ email });
      toast.success("A new code is on its way");
    } catch {
      toast.error("Could not send a new code. Try again in a minute.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-100 flex-col gap-5 rounded-panel border bg-card p-8"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Check your email</h2>
        <p className="text-muted-foreground">
          We sent a 6-digit code to <strong className="break-all text-foreground">{email}</strong>.
          It expires in 10 minutes.
        </p>
      </div>

      {USE_MOCK && (
        <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          Demo mode: no email is sent. The code is{" "}
          <strong className="text-foreground">123456</strong>.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="code">Verification code</Label>
        <Input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          required
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "code-error" : undefined}
          className="text-center font-mono text-lg tracking-[0.5em]"
        />
      </div>

      {error && (
        <p id="code-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={submitting || code.length !== 6}>
        {submitting ? "Please wait…" : "Verify and continue"}
      </Button>

      <div className="flex flex-col items-center gap-1 text-center text-muted-foreground">
        <p>
          No email? Check spam, or{" "}
          <Button
            type="button"
            variant="link"
            className="h-auto p-0 font-medium"
            disabled={wait > 0}
            onClick={resend}
          >
            {wait > 0 ? `resend in ${wait}s` : "resend the code"}
          </Button>
        </p>
        <p>
          Wrong email?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Sign up again
          </Link>
        </p>
      </div>
    </form>
  );
}

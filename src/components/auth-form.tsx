"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, setAccessToken, USE_MOCK } from "@/lib/api";

/** Sign-in and register form. Keeps the access token (the refresh token arrives as an httpOnly
 * cookie), then opens the board. */
export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isLogin = mode === "login";
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Already signed in (or a valid refresh cookie)? Go straight to the board.
  useEffect(() => {
    let active = true;
    void api.restoreSession().then((ok) => {
      if (active && ok) router.replace("/");
    });
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setError(null);
    setSubmitting(true);
    try {
      const res = isLogin
        ? await api.login({ email, password })
        : await api.register({ name: String(form.get("name")), email, password });
      setAccessToken(res.accessToken);
      queryClient.clear(); // drop any previous user's cached data
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-100 flex-col gap-5 rounded-panel border bg-card p-8"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">
          {isLogin ? "Sign in" : "Create an account"}
        </h2>
        <p className="text-muted-foreground">
          {isLogin ? "Welcome back. Enter your details." : "Start planning with your team."}
        </p>
      </div>

      {USE_MOCK && isLogin && (
        <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          Demo mode: sign in as <strong className="text-foreground">demo@taskrail.dev</strong> with
          any password of 8+ characters.
        </p>
      )}

      {!isLogin && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" autoComplete="name" required maxLength={80} />
        </div>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          minLength={8}
          required
          aria-describedby={isLogin ? undefined : "password-hint"}
        />
        {!isLogin && (
          <p id="password-hint" className="text-xs text-muted-foreground">
            At least 8 characters.
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
      </Button>

      <p className="text-center text-muted-foreground">
        {isLogin ? "No account? " : "Already have an account? "}
        <Link
          href={isLogin ? "/register" : "/login"}
          className="font-medium text-primary hover:underline"
        >
          {isLogin ? "Create one" : "Sign in"}
        </Link>
      </p>
    </form>
  );
}

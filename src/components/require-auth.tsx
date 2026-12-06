"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { getTokens } from "@/lib/api";

const subscribe = () => () => {};

/** Client-side guard: no tokens -> /login. The services still check the JWT on every request. */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  // null on the server (unknown), true/false in the browser
  const signedIn = useSyncExternalStore(
    subscribe,
    () => getTokens() !== null,
    () => null,
  );

  useEffect(() => {
    if (signedIn === false) router.replace("/login");
  }, [signedIn, router]);

  if (!signedIn) return null;
  return children;
}

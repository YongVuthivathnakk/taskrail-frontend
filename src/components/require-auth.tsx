"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

/**
 * Client-side guard. The access token lives in memory, so after a reload it first asks for a new one
 * with the refresh cookie (api.restoreSession). No session -> /login. The services still check the
 * JWT on every request.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    void api.restoreSession().then((ok) => {
      if (!active) return;
      if (ok) setSignedIn(true);
      else router.replace("/login");
    });
    return () => {
      active = false;
    };
  }, [router]);

  if (!signedIn) return null;
  return children;
}

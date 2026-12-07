"use client";

import { useState } from "react";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { ApiError } from "@/lib/api";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        // 403/404 will not change on a retry (no access, or the team is gone)
        retry: (count, error) =>
          !(error instanceof ApiError && [403, 404].includes(error.status)) && count < 1,
      },
    },
    // One place to surface failed saves, e.g. "Your role in this team cannot do this".
    mutationCache: new MutationCache({ onError: (error) => toast.error(error.message) }),
    // Failed loads: tell the user when the server refuses (403) or the thing is gone (404).
    queryCache: new QueryCache({
      onError: (error) => {
        if (error instanceof ApiError && (error.status === 403 || error.status === 404))
          toast.error(error.message);
      },
    }),
  });
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(makeQueryClient);

  return (
    <ThemeProvider attribute="class" storageKey="theme" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster position="bottom-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

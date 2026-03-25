"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { useStudyDrop } from "@/components/providers/studydrop-provider";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { authReady, session } = useStudyDrop();

  useEffect(() => {
    if (!authReady) return;
    if (!session && pathname !== "/auth") router.replace("/auth");
  }, [authReady, pathname, router, session]);

  if (!authReady || !session) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Loading your workspace…</div>;
  }

  return <AppShell>{children}</AppShell>;
}

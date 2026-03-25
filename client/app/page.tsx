"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useStudyDrop } from "@/components/providers/studydrop-provider";
import { APP_NAME } from "@/lib/constants";

export default function HomePage() {
  const router = useRouter();
  const { authReady, session } = useStudyDrop();

  useEffect(() => {
    if (!authReady) return;
    router.replace(session ? "/dashboard" : "/auth");
  }, [authReady, router, session]);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.32em] text-muted-foreground">{APP_NAME}</p>
        <h1 className="mt-4 text-4xl font-semibold text-foreground">Your focused self-chat for notes.</h1>
      </div>
    </main>
  );
}

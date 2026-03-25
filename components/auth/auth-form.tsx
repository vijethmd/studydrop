"use client";

import { useEffect, useMemo, useState } from "react";
import { LoaderCircle, LogIn } from "lucide-react";
import { useRouter } from "next/navigation";

import { useStudyDrop } from "@/components/providers/studydrop-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { APP_NAME } from "@/lib/constants";
import { hasSupabaseEnv } from "@/lib/supabase/client";

export function AuthForm() {
  const router = useRouter();
  const { signIn, signUp, signInWithGoogle, session } = useStudyDrop();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const cta = useMemo(() => (mode === "login" ? "Sign In" : "Create Account"), [mode]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const result =
      mode === "login" ? await signIn(email, password) : await signUp(email, password, fullName || email.split("@")[0]);

    setSubmitting(false);

    if (result.error) {
      setMessage(result.error);
      return;
    }

    if (mode === "signup") {
      setMessage("Account created. Check your email if confirmation is enabled, then sign in.");
      setMode("login");
      setPassword("");
      return;
    }

    router.push("/dashboard");
  }

  async function handleGoogleSignIn() {
    setSubmitting(true);
    const result = await signInWithGoogle();
    setSubmitting(false);
    if (result.error) setMessage(result.error);
  }

  useEffect(() => {
    if (session) {
      router.push("/dashboard");
    }
  }, [router, session]);

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
      <section className="hidden bg-[radial-gradient(circle_at_top,rgba(76,155,139,0.32),transparent_42%),linear-gradient(180deg,rgba(255,255,255,0.75),rgba(255,255,255,0.2))] p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="rounded-full border border-white/70 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-slate-600">
          Study-first capture
        </div>
        <div className="space-y-6">
          <h1 className="max-w-xl text-6xl font-semibold leading-tight text-slate-900">
            Save important things like a message to yourself, minus the noise.
          </h1>
          <p className="max-w-lg text-lg leading-8 text-slate-700">
            {APP_NAME} gives you subject folders, fast note capture, reminders, screenshots, and clean search in one focused flow.
          </p>
          <div className="grid max-w-2xl gap-4 md:grid-cols-3">
            {[
              "Quick capture with Enter to save",
              "Chat-style timeline for each subject",
              "Reminders, images, tags, and favorites"
            ].map((item) => (
              <Card key={item} className="border-white/70 bg-white/75 p-5">
                <p className="text-sm leading-6 text-slate-700">{item}</p>
              </Card>
            ))}
          </div>
        </div>
        <p className="text-sm text-slate-500">Built for students who use self-chat as a second brain.</p>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-10">
        <Card className="w-full max-w-md p-6 sm:p-8">
          <div className="mb-8 space-y-3">
            <div className="inline-flex rounded-full bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-[0.26em] text-muted-foreground">
              {APP_NAME}
            </div>
            <h2 className="text-3xl font-semibold text-foreground">{mode === "login" ? "Welcome back" : "Create your focused notes space"}</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              {hasSupabaseEnv()
                ? "Use email/password or Google login to access your personal notes workspace."
                : "Add your Supabase environment variables before using authentication."}
            </p>
            {hasSupabaseEnv() ? null : (
              <p className="rounded-2xl bg-warning/10 px-4 py-3 text-sm text-warning">
                Missing `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
              </p>
            )}
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mode === "signup" ? (
              <Input placeholder="Full name" value={fullName} onChange={(event) => setFullName(event.target.value)} />
            ) : null}
            <Input type="email" placeholder="Email address" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <Input type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />

            {message ? <p className="rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">{message}</p> : null}

            <Button className="w-full gap-2 shadow-[0_16px_30px_-18px_rgba(74,191,176,0.9)]" type="submit" disabled={submitting || !hasSupabaseEnv()}>
              {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              {cta}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs uppercase tracking-[0.22em] text-muted-foreground">or continue with</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            className="w-full bg-[#E8FBF7] text-slate-900 ring-1 ring-[#B7EFE3] hover:bg-[#D8F7F0] dark:bg-[#8AE5D2] dark:text-slate-950 dark:ring-[#8AE5D2]"
            variant="secondary"
            onClick={handleGoogleSignIn}
            disabled={submitting || !hasSupabaseEnv()}
          >
            Google
          </Button>

          <div className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
            <span>{mode === "login" ? "New here?" : "Already have an account?"}</span>
            <button className="font-semibold text-primary" onClick={() => setMode(mode === "login" ? "signup" : "login")} type="button">
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </div>
        </Card>
      </section>
    </div>
  );
}

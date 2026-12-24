"use client";

import { useState } from "react";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { GoogleButton } from "./google-button";

type Mode = "login" | "signup" | "upgrade";

const COPY: Record<Mode, { submit: string; busy: string }> = {
  login: { submit: "Sign in", busy: "Signing in…" },
  signup: { submit: "Create account", busy: "Creating account…" },
  upgrade: { submit: "Save my account", busy: "Saving…" },
};

/** Google or email + password. `upgrade` turns the current guest into a permanent account. */
export function AuthForm({ mode, initialError }: { mode: Mode; initialError?: string }) {
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);

  async function authenticate(email: string, password: string): Promise<{ error?: string; unconfirmed?: boolean }> {
    const { auth } = createClient();
    if (mode === "login") {
      const { error } = await auth.signInWithPassword({ email, password });
      return { error: error?.message };
    }
    if (mode === "signup") {
      const { data, error } = await auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      // No session means Supabase is waiting for the address to be confirmed.
      return { error: error?.message, unconfirmed: !data.session };
    }
    const { data, error } = await auth.updateUser(
      { email, password },
      { emailRedirectTo: `${window.location.origin}/auth/callback` }
    );
    return { error: error?.message, unconfirmed: !!data.user?.new_email };
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    setError(undefined);
    setBusy(true);
    const result = await authenticate(email, String(form.get("password"))).catch(() => ({
      error: "Couldn't reach the server. Check your connection and try again.",
      unconfirmed: false,
    }));
    if (result.error) {
      setError(result.error);
      setBusy(false);
    } else if (result.unconfirmed) {
      setConfirmEmail(email);
    } else {
      // A full load, because the router still holds pages it prefetched while signed out.
      window.location.assign(mode === "upgrade" ? "/profile" : "/dashboard");
    }
  }

  if (confirmEmail) {
    return (
      <div role="status" className="rounded-xl border border-border bg-card p-6 text-center">
        <MailCheck className="mx-auto size-6 text-primary-tint" aria-hidden />
        <p className="mt-3 font-medium">Check your email</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          We sent a link to <span className="break-all text-foreground">{confirmEmail}</span>. Open it to finish.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <GoogleButton link={mode === "upgrade"} />
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or use email <span className="h-px flex-1 bg-border" />
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" className="h-11" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "login" ? undefined : 6}
            aria-describedby={mode === "login" ? undefined : "password-hint"}
            className="h-11"
            required
          />
          {mode !== "login" && (
            <p id="password-hint" className="text-xs text-muted-foreground">
              At least 6 characters
            </p>
          )}
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? COPY[mode].busy : COPY[mode].submit}
        </Button>
      </form>
    </div>
  );
}

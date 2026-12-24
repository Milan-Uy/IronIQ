import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { TryDemoButton } from "@/components/auth/try-demo-button";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  return (
    <>
      <h1 className="tight-display text-3xl font-light">Welcome back</h1>
      <p className="mt-2 mb-8 text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/signup" className="text-primary-tint underline underline-offset-4">
          Create an account
        </Link>
      </p>
      <AuthForm mode="login"
        initialError={error ? "That sign-in link didn't work or has expired. Try again." : undefined}
      />
      <div className="mt-8 rounded-xl border border-border bg-card p-4">
        <p className="mb-3 text-sm text-muted-foreground">
          Just looking? The demo opens with eight weeks of sample training. No sign-up.
        </p>
        <TryDemoButton variant="secondary" className="w-full" />
      </div>
    </>
  );
}

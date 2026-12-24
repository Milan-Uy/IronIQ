import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { TryDemoButton } from "@/components/auth/try-demo-button";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="tight-display text-3xl font-light">Create your account</h1>
      <p className="mt-2 mb-8 text-sm text-muted-foreground">
        Already have one?{" "}
        <Link href="/login" className="text-primary-tint underline underline-offset-4">
          Sign in
        </Link>
      </p>
      <AuthForm mode="signup" />
      <div className="mt-8 rounded-xl border border-border bg-card p-4">
        <p className="mb-3 text-sm text-muted-foreground">
          Just looking? The demo opens with eight weeks of sample training. No sign-up.
        </p>
        <TryDemoButton variant="secondary" className="w-full" />
      </div>
    </>
  );
}

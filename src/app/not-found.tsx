import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { LinkButton } from "@/components/ui/link-button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <Logo />
      <h1 className="tight-display mt-4 text-3xl font-light">That page isn&apos;t on the program.</h1>
      <p className="text-sm text-muted-foreground">The link may be old, or the page may have moved.</p>
      <LinkButton href="/" className="mt-2">Back to IronIQ</LinkButton>
    </div>
  );
}

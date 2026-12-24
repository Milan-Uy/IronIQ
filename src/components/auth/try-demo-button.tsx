"use client";

import { useState } from "react";
import { Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { seedDemo } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

/** One click: a private guest account, filled with sample training, opened on the dashboard. */
export function TryDemoButton({
  label = "Try the live demo",
  ...props
}: { label?: string } & Pick<React.ComponentProps<typeof Button>, "className" | "size" | "variant">) {
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    const { error } = await createClient().auth.signInAnonymously();
    if (error) {
      toast.error("The demo isn't available right now. You can still create a free account.");
      setBusy(false);
      return;
    }
    // A failed seed still leaves a working, empty account that offers the templates.
    await seedDemo().catch(() => {});
    // A full load, because the router still holds pages it prefetched while signed out.
    window.location.assign("/dashboard");
  }

  return (
    <Button onClick={handleClick} disabled={busy} {...props}>
      {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Play className="fill-current" aria-hidden />}
      {busy ? "Setting up your demo…" : label}
    </Button>
  );
}

"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton({ isGuest }: { isGuest: boolean }) {
  const [confirming, setConfirming] = useState(false);

  async function signOut() {
    const { error } = await createClient().auth.signOut();
    if (error) {
      toast.error("Couldn't sign you out. Try again.");
      return;
    }
    // A full load, so nothing from this account stays in the router's cache.
    window.location.assign(isGuest ? "/" : "/login");
  }

  return (
    <>
      <Button variant="outline" onClick={() => (isGuest ? setConfirming(true) : void signOut())}>
        <LogOut aria-hidden /> Sign out
      </Button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Sign out of this guest account?"
        description="There's no way back into a guest account, so its programs and workouts are lost. Save it first if you want to keep them."
        confirmLabel="Sign out anyway"
        onConfirm={signOut}
      />
    </>
  );
}

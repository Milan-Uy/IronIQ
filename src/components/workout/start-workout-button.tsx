"use client";

import { useTransition } from "react";
import { Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { startSession } from "@/app/(app)/track/actions";
import { Button } from "@/components/ui/button";

export function StartWorkoutButton({
  dayId,
  label = "Start workout",
  ...props
}: { dayId: string; label?: string } & Pick<
  React.ComponentProps<typeof Button>,
  "className" | "size" | "variant" | "aria-label"
>) {
  const [isPending, startTransition] = useTransition();

  function handleStart() {
    startTransition(async () => {
      const result = await startSession(dayId);
      if (result?.error) toast.error(result.error);
    });
  }

  return (
    <Button onClick={handleStart} disabled={isPending} {...props}>
      {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Play className="fill-current" aria-hidden />}
      {label}
    </Button>
  );
}

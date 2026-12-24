"use client";

import { useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { removeSessionExercise } from "@/app/(app)/track/actions";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import type { Database } from "@/types/database";
import { SetRow } from "./set-row";

type LoggedSet = Database["public"]["Tables"]["session_sets"]["Row"];

export function SessionExerciseCard({
  sessionId,
  name,
  targetReps,
  setCount,
  notes,
  loggedSets,
  previousSets,
  weightUnit,
  onAddSet,
  onSetChange,
  onRemoved,
}: {
  sessionId: string;
  name: string;
  targetReps: string | null;
  setCount: number;
  notes: string | null;
  loggedSets: LoggedSet[];
  previousSets: LoggedSet[];
  weightUnit: string;
  onAddSet: () => void;
  onSetChange: (setNumber: number, logged: boolean) => void;
  onRemoved: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleRemove() {
    startTransition(async () => {
      const result = await removeSessionExercise(sessionId, name);
      if (result?.error) toast.error(result.error);
      else onRemoved();
    });
  }

  return (
    <section aria-label={name} className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="track-display text-base">{name}</h2>
          <p className="tnum mt-1.5 text-xs text-muted-foreground">
            {targetReps ? `${setCount} × ${targetReps}` : `${setCount} sets`}
            {notes && ` · ${notes}`}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          className="-mt-1 -mr-1 text-muted-foreground"
          aria-label={`Remove ${name}`}
          onClick={() => setConfirming(true)}
          disabled={isPending}
        >
          <X aria-hidden />
        </Button>
      </div>
      <div
        aria-hidden
        className="mb-1.5 grid grid-cols-[1.25rem_1fr_1fr_1fr_2.75rem] gap-2 text-center text-xs text-muted-foreground"
      >
        <span>Set</span>
        <span className="capitalize">{weightUnit}</span>
        <span>Reps</span>
        <span>RPE</span>
        <span />
      </div>
      <div className="space-y-2">
        {Array.from({ length: setCount }, (_, i) => i + 1).map((n) => (
          <SetRow
            key={n}
            sessionId={sessionId}
            exerciseName={name}
            setNumber={n}
            saved={loggedSets.find((s) => s.set_number === n)}
            previous={previousSets.find((s) => s.set_number === n) ?? previousSets.at(-1)}
            onChange={(logged) => onSetChange(n, logged)}
          />
        ))}
      </div>
      <Button variant="ghost" size="sm" className="mt-2 w-full text-muted-foreground" onClick={onAddSet}>
        <Plus aria-hidden /> Add set
      </Button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Remove ${name}?`}
        description="It leaves this workout along with any sets you logged for it. Your program doesn't change."
        confirmLabel="Remove"
        onConfirm={handleRemove}
      />
    </section>
  );
}

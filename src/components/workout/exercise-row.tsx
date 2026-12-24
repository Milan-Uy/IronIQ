"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteExerciseAction, updateExerciseAction } from "@/app/(app)/program/actions";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Database } from "@/types/database";

type Exercise = Database["public"]["Tables"]["workout_exercises"]["Row"];

export function ExerciseRow({
  exercise,
  programId,
  dayId,
  isFirst,
  isLast,
  onMove,
}: {
  exercise: Exercise;
  programId: string;
  dayId: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (by: -1 | 1) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const name = exercise.exercise_name;

  function handleSave(form: FormData) {
    startTransition(async () => {
      const result = await updateExerciseAction(exercise.id, programId, dayId, {
        target_sets: Number(form.get("sets")),
        target_reps: String(form.get("reps")).trim(),
        rest_seconds: Number(form.get("rest")),
      });
      if (result?.error) toast.error("Check the numbers: 1–20 sets, and up to 600 seconds of rest");
      else setEditing(false);
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteExerciseAction(exercise.id, programId, dayId);
      if (result?.error) toast.error(result.error);
      else toast.success(`Removed ${name}`);
    });
  }

  if (editing) {
    const fields = [
      { key: "sets", label: "Sets", value: exercise.target_sets, type: "number", min: 1, max: 20 },
      { key: "reps", label: "Reps", value: exercise.target_reps, type: "text", maxLength: 20 },
      { key: "rest", label: "Rest (s)", value: exercise.rest_seconds ?? 90, type: "number", min: 0, max: 600 },
    ];
    return (
      <li className="p-4 md:px-5">
        <form
          onSubmit={(e) => {
            // Not `action`: React would reset the fields when a save fails.
            e.preventDefault();
            handleSave(new FormData(e.currentTarget));
          }}
        >
          <div className="mb-3 text-sm font-medium">{name}</div>
          <div className="grid grid-cols-3 gap-3">
            {fields.map(({ key, label, value, ...input }) => (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={`${exercise.id}-${key}`} className="text-xs text-muted-foreground">
                  {label}
                </Label>
                <Input id={`${exercise.id}-${key}`} name={key} defaultValue={value} required className="h-9" {...input} />
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? "Saving…" : "Save"}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-center justify-between gap-3 py-3 pr-2 pl-4 md:pl-5">
      <div className="min-w-0">
        <div className="text-sm font-medium">{name}</div>
        <div className="tnum mt-0.5 text-xs text-muted-foreground">
          {exercise.target_sets} × {exercise.target_reps}
          {exercise.rest_seconds ? ` · ${exercise.rest_seconds}s rest` : ""}
          {exercise.notes ? ` · ${exercise.notes}` : ""}
        </div>
      </div>
      <div className="flex shrink-0 text-muted-foreground">
        <Button variant="ghost" size="icon-sm" aria-label={`Move ${name} up`} disabled={isFirst || isPending} onClick={() => onMove(-1)}>
          <ArrowUp aria-hidden />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label={`Move ${name} down`} disabled={isLast || isPending} onClick={() => onMove(1)}>
          <ArrowDown aria-hidden />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label={`Edit ${name}`} onClick={() => setEditing(true)}>
          <Pencil aria-hidden />
        </Button>
        <Button variant="ghost" size="icon-sm" className="hover:text-destructive" aria-label={`Remove ${name}`} onClick={() => setConfirming(true)}>
          <Trash2 aria-hidden />
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Remove ${name}?`}
        description="It leaves this training day. Sets you've already logged stay in your history."
        confirmLabel="Remove"
        onConfirm={handleDelete}
      />
    </li>
  );
}

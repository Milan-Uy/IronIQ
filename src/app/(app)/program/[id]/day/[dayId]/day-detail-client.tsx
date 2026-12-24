"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  addExerciseAction,
  deleteDay,
  reorderExercisesAction,
  updateDay,
} from "@/app/(app)/program/actions";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EditableTitle } from "@/components/editable-title";
import { Page, PageHeader } from "@/components/page";
import { Button } from "@/components/ui/button";
import { ExercisePicker } from "@/components/workout/exercise-picker";
import { ExerciseRow } from "@/components/workout/exercise-row";
import { MuscleGroupBadge } from "@/components/workout/muscle-group-badge";
import { StartWorkoutButton } from "@/components/workout/start-workout-button";
import type { ProgramWithDays } from "@/lib/supabase/programs";

export function DayDetailClient({
  program,
  day,
}: {
  program: ProgramWithDays;
  day: ProgramWithDays["workout_days"][number];
}) {
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  // Reverts to the server order by itself if a reorder fails.
  const [exercises, setExercises] = useOptimistic(day.workout_exercises);

  function handleAddExercise(name: string) {
    startTransition(async () => {
      const result = await addExerciseAction(day.id, program.id, name, 3, "8-12", 90);
      if (result?.error) toast.error(result.error);
      else toast.success(`Added ${name}`);
    });
  }

  function handleMove(index: number, by: -1 | 1) {
    const order = [...exercises];
    [order[index], order[index + by]] = [order[index + by], order[index]];
    startTransition(async () => {
      setExercises(order);
      const result = await reorderExercisesAction(day.id, program.id, order.map((e) => e.id));
      if (result?.error) toast.error(result.error);
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteDay(day.id, program.id);
      if (result?.error) toast.error(result.error);
    });
  }

  return (
    <Page className="max-w-3xl">
      <PageHeader
        back={{ href: `/program/${program.id}`, label: program.name }}
        title={
          <EditableTitle
            value={day.name}
            label="Rename day"
            onSave={(name) => updateDay(day.id, program.id, { name })}
          />
        }
        description={
          day.target_muscles.length > 0 && (
            <span className="flex flex-wrap gap-1.5">
              {day.target_muscles.map((m) => (
                <MuscleGroupBadge key={m} muscle={m} />
              ))}
            </span>
          )
        }
        actions={
          <>
            {program.is_active && exercises.length > 0 && <StartWorkoutButton dayId={day.id} label="Start" />}
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive"
              aria-label="Delete day"
              onClick={() => setConfirming(true)}
              disabled={isPending}
            >
              <Trash2 aria-hidden />
            </Button>
          </>
        }
      />

      {exercises.length > 0 ? (
        <ol className="mb-4 divide-y divide-border rounded-xl border border-border bg-card">
          {exercises.map((exercise, index) => (
            <ExerciseRow
              key={exercise.id}
              exercise={exercise}
              programId={program.id}
              dayId={day.id}
              isFirst={index === 0}
              isLast={index === exercises.length - 1}
              onMove={(by) => handleMove(index, by)}
            />
          ))}
        </ol>
      ) : (
        <p className="mb-4 text-sm text-muted-foreground">
          No exercises yet. Add the first one and set its sets, reps and rest.
        </p>
      )}
      <ExercisePicker onSelect={handleAddExercise} label="Add exercise" />

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete ${day.name}?`}
        description="This also deletes its exercises and every workout you logged for this day. You can't undo this."
        confirmLabel="Delete day"
        onConfirm={handleDelete}
      />
    </Page>
  );
}

"use client";

import { useState } from "react";
import { ExercisePicker } from "@/components/workout/exercise-picker";
import { RestTimer, type Rest } from "@/components/workout/rest-timer";
import { SessionExerciseCard } from "@/components/workout/session-exercise-card";
import { SessionHeader } from "@/components/workout/session-header";
import type { SessionWithSets } from "@/lib/supabase/sessions";
import type { Database } from "@/types/database";

type Exercise = Database["public"]["Tables"]["workout_exercises"]["Row"];
type LoggedSet = Database["public"]["Tables"]["session_sets"]["Row"];

interface SessionExercise {
  name: string;
  sets: number;
  targetReps: string | null;
  rest: number;
  notes: string | null;
}

const DEFAULT_REST = 90;

/** Planned exercises, plus anything logged this session that isn't in the plan. */
function buildExercises(planned: Exercise[], logged: LoggedSet[]): SessionExercise[] {
  const list: SessionExercise[] = planned.map((e) => ({
    name: e.exercise_name,
    sets: e.target_sets,
    targetReps: e.target_reps,
    rest: e.rest_seconds ?? DEFAULT_REST,
    notes: e.notes,
  }));
  for (const s of logged) {
    let entry = list.find((e) => e.name === s.exercise_name);
    if (!entry) {
      entry = { name: s.exercise_name, sets: 3, targetReps: null, rest: DEFAULT_REST, notes: null };
      list.push(entry);
    }
    entry.sets = Math.max(entry.sets, s.set_number);
  }
  return list;
}

const startRest = (e: SessionExercise): Rest => ({
  endsAt: Date.now() + e.rest * 1000,
  seconds: e.rest,
  label: e.name,
});

const setKey = (exercise: string, setNumber: number) => `${exercise}#${setNumber}`;

export function SessionClient({
  session,
  dayName,
  plannedExercises,
  previousSets,
  weightUnit,
}: {
  session: SessionWithSets;
  dayName: string;
  plannedExercises: Exercise[];
  previousSets: LoggedSet[];
  weightUnit: string;
}) {
  const [exercises, setExercises] = useState(() => buildExercises(plannedExercises, session.session_sets));
  const [done, setDone] = useState(
    () => new Set(session.session_sets.map((s) => setKey(s.exercise_name, s.set_number)))
  );
  const [rest, setRest] = useState<Rest | null>(null);

  const total = exercises.reduce((acc, e) => acc + e.sets, 0);

  function handleSetChange(exercise: SessionExercise, setNumber: number, logged: boolean) {
    setDone((prev) => {
      const next = new Set(prev);
      if (logged) next.add(setKey(exercise.name, setNumber));
      else next.delete(setKey(exercise.name, setNumber));
      return next;
    });
    if (logged && exercise.rest > 0) {
      setRest(startRest(exercise));
    }
  }

  function handleAddExercise(name: string) {
    setExercises((prev) =>
      prev.some((e) => e.name === name)
        ? prev
        : [...prev, { name, sets: 3, targetReps: null, rest: DEFAULT_REST, notes: null }]
    );
  }

  function handleRemoved(name: string) {
    setExercises((prev) => prev.filter((e) => e.name !== name));
    setDone((prev) => new Set([...prev].filter((key) => !key.startsWith(`${name}#`))));
  }

  return (
    <div className="track-surface min-h-dvh flex-1 bg-background text-foreground">
      <SessionHeader
        sessionId={session.id}
        dayName={dayName}
        startedAt={session.started_at}
        initialNotes={session.notes}
        doneSets={done.size}
        totalSets={total}
      />
      <div className="mx-auto max-w-2xl space-y-4 px-4 pt-4 pb-32">
        {exercises.map((e) => (
          <SessionExerciseCard
            key={e.name}
            sessionId={session.id}
            name={e.name}
            targetReps={e.targetReps}
            setCount={e.sets}
            notes={e.notes}
            loggedSets={session.session_sets.filter((s) => s.exercise_name === e.name)}
            previousSets={previousSets.filter((s) => s.exercise_name === e.name)}
            weightUnit={weightUnit}
            onAddSet={() =>
              setExercises((prev) => prev.map((x) => (x.name === e.name ? { ...x, sets: x.sets + 1 } : x)))
            }
            onSetChange={(setNumber, logged) => handleSetChange(e, setNumber, logged)}
            onRemoved={() => handleRemoved(e.name)}
          />
        ))}
        <ExercisePicker onSelect={handleAddExercise} label="Add exercise" />
      </div>
      {rest && <RestTimer key={rest.endsAt} rest={rest} onChange={setRest} />}
    </div>
  );
}

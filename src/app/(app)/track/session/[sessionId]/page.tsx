import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient, getProfile, getUser } from "@/lib/supabase/server";
import { getSessionWithSets, getLastSessionForDay } from "@/lib/supabase/sessions";
import { SessionClient } from "./session-client";
import type { Database } from "@/types/database";

export const metadata: Metadata = { title: "Workout" };

export default async function SessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const [{ sessionId }, user, supabase] = await Promise.all([params, getUser(), createClient()]);
  if (!user) return null;

  let session;
  try {
    session = await getSessionWithSets(sessionId);
  } catch {
    notFound();
  }

  // Back button or an old tab after finishing: show the result instead of a dead end.
  if (session.status === "completed") redirect(`/insights/session/${sessionId}`);

  // Fetch day data, profile (for weight unit), and last session in parallel
  const [dayResult, profile, lastSession] = await Promise.all([
    supabase
      .from("workout_days")
      .select(`*, workout_exercises (*)`)
      .eq("id", session.day_id)
      .single(),
    getProfile(),
    getLastSessionForDay(user.id, session.day_id),
  ]);

  if (!dayResult.data) notFound();

  type DayRow = Database["public"]["Tables"]["workout_days"]["Row"];
  type ExerciseRow = Database["public"]["Tables"]["workout_exercises"]["Row"];
  const day = dayResult.data as unknown as DayRow & { workout_exercises: ExerciseRow[] };

  const exercises = day.workout_exercises.sort(
    (a, b) => a.exercise_order - b.exercise_order
  );

  return (
    <SessionClient
      session={session}
      dayName={day.name}
      plannedExercises={exercises}
      previousSets={lastSession?.session_sets ?? []}
      weightUnit={profile?.weight_unit ?? "lbs"}
    />
  );
}

import { cache } from "react";
import { createClient } from "./server";
import { resolveMuscleGroup } from "@/lib/exercises";
import {
  estimateOneRepMax,
  findPersonalRecords,
  setsVolume,
  weeksAgo,
  type HistorySession,
  type PersonalRecord,
} from "@/lib/training";

export interface CompletedSession {
  id: string;
  day_id: string;
  day_name: string;
  target_muscles: string[];
  started_at: string;
  completed_at: string;
  set_count: number;
  total_volume: number;
  duration_minutes: number;
}

export interface SessionDetailSet {
  id: string;
  exercise_name: string;
  set_number: number;
  reps: number | null;
  weight: number | null;
  rpe: number | null;
}

export interface SessionDetail {
  id: string;
  day_id: string;
  day_name: string;
  started_at: string;
  completed_at: string;
  notes: string | null;
  /** In the order the exercises were performed. */
  sets: SessionDetailSet[];
}

export interface WeeklyVolume {
  /** First day of the 7-day window. */
  week: string;
  volume: number;
  sessions: number;
}

export interface MuscleVolume {
  muscleGroup: string;
  sets: number;
}

export interface ExerciseProgression {
  sessionDate: string;
  maxWeight: number;
  e1rm: number;
}

const DAY = 86_400_000;

/**
 * A year of completed sessions, oldest first. Every aggregate below derives from this
 * one query, cached per request.
 */
export const getTrainingHistory = cache(async (userId: string): Promise<HistorySession[]> => {
  const supabase = await createClient();
  // Newest first, so if the API's row cap ever bites it drops the oldest sessions.
  const { data, error } = await supabase
    .from("workout_sessions")
    .select("id, day_id, completed_at, session_sets (exercise_name, reps, weight)")
    .eq("user_id", userId)
    .eq("status", "completed")
    .gte("completed_at", new Date(Date.now() - 365 * DAY).toISOString())
    .order("completed_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as HistorySession[]).reverse();
});

export async function getCompletedSessions(
  userId: string,
  limit = 20,
  offset = 0
): Promise<CompletedSession[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workout_sessions")
    .select(`
      id, day_id, started_at, completed_at,
      session_sets (reps, weight),
      workout_days (name, target_muscles)
    `)
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("completed_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;

  return (data as unknown as Array<{
    id: string;
    day_id: string;
    started_at: string;
    completed_at: string;
    session_sets: Array<{ reps: number | null; weight: number | null }>;
    workout_days: { name: string; target_muscles: string[] } | null;
  }>).map((s) => ({
    id: s.id,
    day_id: s.day_id,
    day_name: s.workout_days?.name ?? "Workout",
    target_muscles: s.workout_days?.target_muscles ?? [],
    started_at: s.started_at,
    completed_at: s.completed_at,
    set_count: s.session_sets.length,
    total_volume: Math.round(setsVolume(s.session_sets)),
    duration_minutes: Math.round(
      (new Date(s.completed_at).getTime() - new Date(s.started_at).getTime()) / 60000
    ),
  }));
}

export async function getSessionDetail(sessionId: string): Promise<SessionDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workout_sessions")
    .select(`
      id, day_id, started_at, completed_at, notes,
      session_sets (id, exercise_name, set_number, reps, weight, rpe, created_at),
      workout_days (name)
    `)
    .eq("id", sessionId)
    .single();
  if (error || !data) return null;

  const typed = data as unknown as Omit<SessionDetail, "sets" | "day_name"> & {
    session_sets: (SessionDetailSet & { created_at: string })[];
    workout_days: { name: string } | null;
  };

  const firstLogged = new Map<string, string>();
  for (const s of typed.session_sets) {
    const seen = firstLogged.get(s.exercise_name);
    if (!seen || s.created_at < seen) firstLogged.set(s.exercise_name, s.created_at);
  }
  const sets = typed.session_sets.sort((a, b) => {
    if (a.exercise_name === b.exercise_name) return a.set_number - b.set_number;
    return firstLogged.get(a.exercise_name)!.localeCompare(firstLogged.get(b.exercise_name)!);
  });

  return {
    id: typed.id,
    day_id: typed.day_id,
    day_name: typed.workout_days?.name ?? "Workout",
    started_at: typed.started_at,
    completed_at: typed.completed_at,
    notes: typed.notes,
    sets,
  };
}

/** Rolling 7-day windows ending today, oldest first. Weeks without training are kept as zeros. */
export async function getVolumeByWeek(userId: string, weekCount = 8): Promise<WeeklyVolume[]> {
  const history = await getTrainingHistory(userId);
  const now = Date.now();
  const weeks: WeeklyVolume[] = Array.from({ length: weekCount }, (_, i) => ({
    week: new Date(now - (weekCount - i) * 7 * DAY + DAY).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    volume: 0,
    sessions: 0,
  }));
  for (const session of history) {
    const week = weeks[weekCount - 1 - weeksAgo(session.completed_at, now)];
    if (!week) continue;
    week.volume += Math.round(setsVolume(session.session_sets));
    week.sessions += 1;
  }
  return weeks;
}

export async function getVolumeByMuscleGroup(userId: string, daysBack = 30): Promise<MuscleVolume[]> {
  const history = await getTrainingHistory(userId);
  const since = Date.now() - daysBack * DAY;
  const groups = new Map<string, number>();
  for (const session of history) {
    if (new Date(session.completed_at).getTime() < since) continue;
    for (const set of session.session_sets) {
      const group = resolveMuscleGroup(set.exercise_name) ?? "other";
      groups.set(group, (groups.get(group) ?? 0) + 1);
    }
  }
  return Array.from(groups, ([muscleGroup, sets]) => ({ muscleGroup, sets })).sort((a, b) => b.sets - a.sets);
}

export async function getProgressionForExercise(
  userId: string,
  exerciseName: string,
  sessionCount = 12
): Promise<ExerciseProgression[]> {
  const history = await getTrainingHistory(userId);
  const result: ExerciseProgression[] = [];
  for (const session of history) {
    const sets = session.session_sets.filter(
      (s) => s.exercise_name.toLowerCase() === exerciseName.toLowerCase()
    );
    if (sets.length === 0) continue;
    result.push({
      sessionDate: new Date(session.completed_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      maxWeight: Math.max(...sets.map((s) => s.weight)),
      e1rm: Math.round(Math.max(...sets.map((s) => estimateOneRepMax(s.weight, s.reps)))),
    });
  }
  return result.slice(-sessionCount);
}

/** Exercises from the last 90 days: heaviest first, so the main lifts lead the list. */
export async function getRecentExerciseNames(userId: string): Promise<string[]> {
  const history = await getTrainingHistory(userId);
  const since = Date.now() - 90 * DAY;
  const heaviest = new Map<string, number>();
  for (const session of history) {
    if (new Date(session.completed_at).getTime() < since) continue;
    for (const s of session.session_sets) {
      heaviest.set(s.exercise_name, Math.max(heaviest.get(s.exercise_name) ?? 0, s.weight));
    }
  }
  return Array.from(heaviest).sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

/** Personal records, newest first. */
export async function getPersonalRecords(userId: string): Promise<PersonalRecord[]> {
  return findPersonalRecords(await getTrainingHistory(userId));
}

/** Pure training maths, shared by the dashboard, insights and session pages. */

export interface HistorySet {
  exercise_name: string;
  reps: number;
  weight: number;
}

export interface HistorySession {
  id: string;
  day_id: string;
  completed_at: string;
  session_sets: HistorySet[];
}

export interface PersonalRecord {
  sessionId: string;
  exerciseName: string;
  weight: number;
  reps: number;
  /** Estimated one-rep max of the record set, and of the best set before it. */
  e1rm: number;
  previousE1rm: number;
  achievedAt: string;
}

const DAY = 86_400_000;

/** Epley estimate. Reps are capped at 12, past which the formula overshoots. */
export function estimateOneRepMax(weight: number, reps: number): number {
  if (reps <= 1) return weight;
  return weight * (1 + Math.min(reps, 12) / 30);
}

export function setsVolume(sets: { reps: number | null; weight: number | null }[]): number {
  return sets.reduce((acc, s) => acc + (s.reps ?? 0) * (s.weight ?? 0), 0);
}

/**
 * Every session where a lift beat its previous best estimated 1RM, newest first.
 * The first time a lift appears sets the baseline and is not a record.
 * `history` must be oldest first.
 */
export function findPersonalRecords(history: HistorySession[]): PersonalRecord[] {
  const best = new Map<string, number>();
  const records: PersonalRecord[] = [];

  for (const session of history) {
    const top = new Map<string, HistorySet & { e1rm: number }>();
    for (const s of session.session_sets) {
      if (s.weight <= 0) continue;
      const e1rm = estimateOneRepMax(s.weight, s.reps);
      if (e1rm > (top.get(s.exercise_name)?.e1rm ?? 0)) top.set(s.exercise_name, { ...s, e1rm });
    }
    for (const [name, s] of top) {
      const previous = best.get(name);
      if (previous === undefined || s.e1rm > previous) {
        best.set(name, s.e1rm);
        if (previous !== undefined) {
          records.push({
            sessionId: session.id,
            exerciseName: name,
            weight: s.weight,
            reps: s.reps,
            e1rm: Math.round(s.e1rm),
            previousE1rm: Math.round(previous),
            achievedAt: session.completed_at,
          });
        }
      }
    }
  }
  return records.reverse();
}

/** The most recent record per lift. `records` must be newest first. */
export function latestRecordPerLift(records: PersonalRecord[]): PersonalRecord[] {
  const seen = new Set<string>();
  return records.filter((r) => !seen.has(r.exerciseName) && seen.add(r.exerciseName));
}

/** Index of the rolling 7-day window a date falls in: 0 = the last 7 days, 1 = the 7 before that. */
export function weeksAgo(iso: string, now = Date.now()): number {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / (7 * DAY)));
}

/** Consecutive 7-day windows with at least one session. An empty current window does not break it. */
export function weekStreak(completedAt: string[], now = Date.now()): number {
  const weeks = new Set(completedAt.map((iso) => weeksAgo(iso, now)));
  let week = weeks.has(0) ? 0 : 1;
  let streak = 0;
  while (weeks.has(week)) {
    streak++;
    week++;
  }
  return streak;
}

/** The day after the last completed one, wrapping round. Falls back to the first day. */
export function pickNextDay<T extends { id: string }>(days: T[], lastDayId: string | undefined): T | null {
  if (days.length === 0) return null;
  const last = days.findIndex((d) => d.id === lastDayId);
  return days[(last + 1) % days.length];
}

/** Rough session length: 40 s of work per set plus the planned rest. */
export function estimateMinutes(exercises: { target_sets: number; rest_seconds: number | null }[]): number {
  const seconds = exercises.reduce((acc, e) => acc + e.target_sets * (40 + (e.rest_seconds ?? 90)), 0);
  return Math.round(seconds / 60 / 5) * 5;
}

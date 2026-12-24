import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { upperLowerTemplate } from "@/lib/templates/upper-lower";
import { adoptTemplate, setActiveProgram, getProgram } from "@/lib/supabase/programs";

/** Working weight in lbs at the start of the block, and what a good week adds. */
const LIFTS: Record<string, { start: number; step: number }> = {
  "Barbell Bench Press": { start: 165, step: 5 },
  "Barbell Bent-Over Row": { start: 145, step: 5 },
  "Dumbbell Shoulder Press": { start: 45, step: 2.5 },
  "Lat Pulldown": { start: 130, step: 5 },
  "Dumbbell Bicep Curl": { start: 25, step: 2.5 },
  "Cable Tricep Pushdown": { start: 50, step: 2.5 },
  "Dumbbell Lateral Raise": { start: 15, step: 2.5 },
  "Barbell Squat": { start: 225, step: 10 },
  "Barbell Romanian Deadlift": { start: 185, step: 5 },
  "Leg Press": { start: 320, step: 10 },
  "Leg Curl": { start: 90, step: 5 },
  "Dumbbell Walking Lunge": { start: 40, step: 2.5 },
  "Standing Calf Raise": { start: 140, step: 5 },
  "Dumbbell Incline Bench Press": { start: 60, step: 2.5 },
  "Cable Chest Fly": { start: 30, step: 2.5 },
  "Seated Cable Row": { start: 120, step: 5 },
  "Cable Face Pull": { start: 40, step: 2.5 },
  "Barbell Curl": { start: 65, step: 2.5 },
  "Barbell Deadlift": { start: 275, step: 10 },
  "Barbell Front Squat": { start: 155, step: 5 },
  "Hip Thrust": { start: 205, step: 10 },
  "Leg Extension": { start: 100, step: 5 },
  "Seated Calf Raise": { start: 90, step: 5 },
};

const WEEKS = 8;
/** Steps gained by each week: steady progress, a stall, then a lighter deload week before a new peak. */
const STEPS = [0, 1, 2, 2, 3, -1, 4, 5];
const DELOAD_WEEK = 5;
/** Days before today each program day was last trained, first program day first. */
const DAY_OFFSETS = [6, 5, 3, 2];

const NOTES: Record<string, string> = {
  "7-1": "Squats moved fast. Brace held up on the last set.",
  "7-0": "Bench felt strong. Paused every rep.",
  "5-3": "Deload week. Kept everything easy.",
};

/**
 * Fills a brand-new guest account with eight weeks of training, so the demo opens on
 * a lived-in app. Runs as the guest through RLS: it can only ever write their own rows.
 */
export async function seedDemoAccount(supabase: SupabaseClient<Database>, userId: string): Promise<void> {
  const programId = await adoptTemplate(userId, upperLowerTemplate);
  await setActiveProgram(userId, programId);
  const { workout_days: days } = await getProgram(programId);

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      display_name: "Demo Lifter",
      fitness_goal: "strength",
      experience_level: "intermediate",
      preferred_split: "upper_lower",
      workouts_per_week: 4,
    })
    .eq("id", userId);
  if (profileError) throw profileError;

  const now = Date.now();
  const sessions: Database["public"]["Tables"]["workout_sessions"]["Insert"][] = [];
  const sets: Database["public"]["Tables"]["session_sets"]["Insert"][] = [];

  for (let week = 0; week < WEEKS; week++) {
    days.forEach((day, d) => {
      const id = crypto.randomUUID();
      const start = now - ((WEEKS - 1 - week) * 7 + DAY_OFFSETS[d]) * 86_400_000 - 90 * 60_000;
      let clock = start;

      for (const ex of day.workout_exercises) {
        const lift = LIFTS[ex.exercise_name] ?? { start: 0, step: 0 };
        const weight = lift.start + lift.step * STEPS[week];
        const topReps = Number(ex.target_reps.split("-").at(-1));
        for (let n = 1; n <= ex.target_sets; n++) {
          clock += (40 + (ex.rest_seconds ?? 90)) * 1000;
          sets.push({
            session_id: id,
            exercise_name: ex.exercise_name,
            set_number: n,
            weight,
            // Reps drop off across sets, as they do.
            reps: Math.max(1, topReps - Math.floor((n - 1) / 2) - (week % 2)),
            rpe: week === DELOAD_WEEK ? 6 : Math.min(9.5, 7 + n * 0.5),
            created_at: new Date(clock).toISOString(),
          });
        }
      }

      sessions.push({
        id,
        user_id: userId,
        day_id: day.id,
        started_at: new Date(start).toISOString(),
        completed_at: new Date(clock + 5 * 60_000).toISOString(),
        status: "completed",
        notes: NOTES[`${week}-${d}`] ?? null,
      });
    });
  }

  const { error: sessionError } = await supabase.from("workout_sessions").insert(sessions);
  if (sessionError) throw sessionError;
  const { error: setError } = await supabase.from("session_sets").insert(sets);
  if (setError) throw setError;
}

import { Panel } from "@/components/page";
import { formatDuration, plural } from "@/lib/format";
import type { ProgramWithDays } from "@/lib/supabase/programs";
import { estimateMinutes } from "@/lib/training";
import { MuscleGroupBadge } from "./muscle-group-badge";
import { StartWorkoutButton } from "./start-workout-button";

export function DayPicker({
  days,
  nextDayId,
}: {
  days: ProgramWithDays["workout_days"];
  nextDayId?: string;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {days.map((day) => {
        const isNext = day.id === nextDayId;
        return (
          <Panel
            key={day.id}
            className={isNext ? "flex flex-col border-primary/50" : "flex flex-col"}
            style={isNext ? { background: "var(--gradient-accent), var(--card)" } : undefined}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="tight-display text-lg font-normal">{day.name}</h2>
              {isNext && <span className="text-xs font-medium text-primary-tint">Up next</span>}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {plural(day.workout_exercises.length, "exercise")} · about{" "}
              {formatDuration(estimateMinutes(day.workout_exercises))}
            </p>
            <div className="mt-3 mb-5 flex flex-wrap gap-1.5">
              {day.target_muscles.map((m) => (
                <MuscleGroupBadge key={m} muscle={m} />
              ))}
            </div>
            <StartWorkoutButton
              dayId={day.id}
              variant={isNext ? "default" : "secondary"}
              className="mt-auto w-full"
              aria-label={`Start workout: ${day.name}`}
            />
          </Panel>
        );
      })}
    </div>
  );
}

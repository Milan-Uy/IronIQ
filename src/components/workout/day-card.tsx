import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { plural } from "@/lib/format";
import type { ProgramWithDays } from "@/lib/supabase/programs";
import { MuscleGroupBadge } from "./muscle-group-badge";

export function DayCard({ day, programId }: { day: ProgramWithDays["workout_days"][number]; programId: string }) {
  return (
    <Link
      href={`/program/${programId}/day/${day.id}`}
      className="group flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-input"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="tight-display truncate text-lg font-normal">{day.name}</h3>
        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
          aria-hidden
        />
      </div>
      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {day.workout_exercises.length > 0
          ? day.workout_exercises.map((e) => e.exercise_name).join(", ")
          : "No exercises yet"}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
        {day.target_muscles.map((m) => (
          <MuscleGroupBadge key={m} muscle={m} />
        ))}
        <span className="tnum ml-auto text-xs text-muted-foreground">
          {plural(day.workout_exercises.length, "exercise")}
        </span>
      </div>
    </Link>
  );
}

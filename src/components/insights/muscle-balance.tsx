import type { MuscleVolume } from "@/lib/supabase/insights";

/** Sets per muscle group as labelled bars. Plain HTML: every value is readable without hovering. */
export function MuscleBalance({ data }: { data: MuscleVolume[] }) {
  const max = Math.max(...data.map((d) => d.sets), 1);
  return (
    <ul className="space-y-3">
      {data.map(({ muscleGroup, sets }) => (
        <li key={muscleGroup} className="grid grid-cols-[88px_1fr_32px] items-center gap-3 text-sm">
          <span className="capitalize">{muscleGroup}</span>
          <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
            <span
              className="block h-full rounded-full"
              style={{
                width: `${(sets / max) * 100}%`,
                background: "var(--chart-1)",
              }}
            />
          </span>
          <span className="tnum text-right text-muted-foreground">{sets}</span>
        </li>
      ))}
    </ul>
  );
}

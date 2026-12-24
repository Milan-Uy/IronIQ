import { StickyNote, Trophy } from "lucide-react";
import { LocalDate } from "@/components/local-date";
import { Page, PageHeader, Panel } from "@/components/page";
import { StatCard } from "@/components/stat-card";
import { LinkButton } from "@/components/ui/link-button";
import { formatDuration, formatVolume, plural } from "@/lib/format";
import type { SessionDetail } from "@/lib/supabase/insights";
import { setsVolume, type PersonalRecord } from "@/lib/training";

export function SessionDetailView({
  session,
  records,
  unit,
  justFinished,
}: {
  session: SessionDetail;
  records: PersonalRecord[];
  unit: string;
  justFinished: boolean;
}) {
  const exercises = new Map<string, SessionDetail["sets"]>();
  for (const s of session.sets) {
    exercises.set(s.exercise_name, [...(exercises.get(s.exercise_name) ?? []), s]);
  }
  const recordByLift = new Map(records.map((r) => [r.exerciseName, r]));
  const minutes = Math.round(
    (new Date(session.completed_at).getTime() - new Date(session.started_at).getTime()) / 60000
  );

  return (
    <Page className="max-w-3xl">
      {justFinished ? (
        <section
          className="animate-rise mb-6 rounded-xl border border-primary/40 p-6 text-center md:p-8"
          style={{ background: "var(--gradient-hero), var(--card)" }}
        >
          <p className="text-sm text-primary-tint">{session.day_name} complete</p>
          <h1 className="tight-hero mt-2 text-3xl font-light md:text-4xl">
            {records.length > 0 ? `${plural(records.length, "new record")} today.` : "Good work today."}
          </h1>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <LinkButton href="/dashboard">Back to dashboard</LinkButton>
            <LinkButton
              href={`/coach?q=${encodeURIComponent(`How did my ${session.day_name} workout go?`)}`}
              variant="outline"
            >
              Review it with the coach
            </LinkButton>
          </div>
        </section>
      ) : (
        <PageHeader
          title={session.day_name}
          description={<LocalDate iso={session.completed_at} format="long" />}
          back={{ href: "/insights?tab=history", label: "Workout history" }}
        />
      )}

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Duration" value={formatDuration(minutes)} />
        <StatCard label="Sets" value={session.sets.length} />
        <StatCard label="Volume" value={formatVolume(setsVolume(session.sets))} unit={unit} />
      </div>

      {session.notes && (
        <Panel className="mt-4 flex items-start gap-3 text-sm">
          <StickyNote className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <p className="whitespace-pre-wrap">{session.notes}</p>
        </Panel>
      )}

      <div className="mt-6 space-y-4">
        {Array.from(exercises, ([name, sets]) => {
          const record = recordByLift.get(name);
          return (
            <Panel key={name}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-medium">{name}</h2>
                {record ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-2.5 py-1 text-xs text-warning">
                    <Trophy className="size-3" aria-hidden /> Record: est. 1RM {record.e1rm} {unit}
                  </span>
                ) : (
                  <span className="tnum text-xs text-muted-foreground">
                    {formatVolume(setsVolume(sets))} {unit}
                  </span>
                )}
              </div>
              <table className="tnum w-full text-sm">
                <thead className="text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="w-12 pb-1.5 text-left font-normal">Set</th>
                    <th scope="col" className="pb-1.5 text-right font-normal">Weight</th>
                    <th scope="col" className="pb-1.5 text-right font-normal">Reps</th>
                    <th scope="col" className="pb-1.5 text-right font-normal">RPE</th>
                  </tr>
                </thead>
                <tbody>
                  {sets.map((s) => (
                    <tr key={s.id} className="border-t border-border">
                      <td className="py-2 text-muted-foreground">{s.set_number}</td>
                      <td className="py-2 text-right">{s.weight || "Bodyweight"}</td>
                      <td className="py-2 text-right">{s.reps ?? "–"}</td>
                      <td className="py-2 text-right text-muted-foreground">{s.rpe ?? "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          );
        })}
      </div>
    </Page>
  );
}

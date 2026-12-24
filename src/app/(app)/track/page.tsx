import type { Metadata } from "next";
import { Dumbbell } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Page, PageHeader } from "@/components/page";
import { LinkButton } from "@/components/ui/link-button";
import { ActiveSessionBanner } from "@/components/workout/active-session-banner";
import { DayPicker } from "@/components/workout/day-picker";
import { getTrainingHistory } from "@/lib/supabase/insights";
import { getActiveProgram } from "@/lib/supabase/programs";
import { getUser } from "@/lib/supabase/server";
import { getActiveSession } from "@/lib/supabase/sessions";
import { pickNextDay } from "@/lib/training";

export const metadata: Metadata = { title: "Train" };

export default async function TrackPage() {
  const user = await getUser();
  if (!user) return null;

  const [activeSession, program, history] = await Promise.all([
    getActiveSession(user.id),
    getActiveProgram(user.id),
    getTrainingHistory(user.id),
  ]);
  const days = program?.workout_days ?? [];
  const trainable = days.filter((d) => d.workout_exercises.length > 0);
  const next = pickNextDay(trainable, history.at(-1)?.day_id);

  return (
    <Page>
      <PageHeader
        title="Train"
        description={
          activeSession
            ? "Finish or discard the open workout before starting another"
            : program
              ? `Pick a day from ${program.name}`
              : "Log your sets as you go"
        }
      />
      {activeSession ? (
        <ActiveSessionBanner
          sessionId={activeSession.id}
          dayName={days.find((d) => d.id === activeSession.day_id)?.name ?? "Workout"}
          startedAt={activeSession.started_at}
          setCount={activeSession.session_sets.length}
        />
      ) : !program ? (
        <EmptyState
          icon={Dumbbell}
          title="No active program"
          description="Workouts come from your active program. Pick a template and you can train in a minute."
          action={<LinkButton href="/program">Choose a program</LinkButton>}
        />
      ) : trainable.length === 0 ? (
        <EmptyState
          icon={Dumbbell}
          title={`${program.name} has no exercises yet`}
          description="Add a training day with at least one exercise, then come back to start it."
          action={<LinkButton href={`/program/${program.id}`}>Set up the program</LinkButton>}
        />
      ) : (
        <DayPicker days={trainable} nextDayId={next?.id} />
      )}
    </Page>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardList, MessageSquare, Trophy } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { VolumeChart } from "@/components/insights/charts";
import { SessionList } from "@/components/insights/session-list";
import { LocalDate } from "@/components/local-date";
import { Page, PageHeader, Panel, SectionTitle } from "@/components/page";
import { StatCard } from "@/components/stat-card";
import { LinkButton } from "@/components/ui/link-button";
import { ActiveSessionBanner } from "@/components/workout/active-session-banner";
import { StartWorkoutButton } from "@/components/workout/start-workout-button";
import { formatVolume, plural } from "@/lib/format";
import {
  getCompletedSessions,
  getPersonalRecords,
  getTrainingHistory,
  getVolumeByWeek,
} from "@/lib/supabase/insights";
import { getActiveProgram } from "@/lib/supabase/programs";
import { getProfile, getUser } from "@/lib/supabase/server";
import { getActiveSession } from "@/lib/supabase/sessions";
import { estimateMinutes, latestRecordPerLift, pickNextDay, weekStreak, weeksAgo } from "@/lib/training";

export const metadata: Metadata = { title: "Dashboard" };

const COACH_PROMPTS = [
  "How has my training volume changed lately?",
  "What can I do instead of barbell bench press?",
  "Build me a 4-day strength program",
];

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) return null;

  const [profile, program, activeSession, sessions, history, weeks, records] = await Promise.all([
    getProfile(),
    getActiveProgram(user.id),
    getActiveSession(user.id),
    getCompletedSessions(user.id, 4),
    getTrainingHistory(user.id),
    getVolumeByWeek(user.id, 8),
    getPersonalRecords(user.id),
  ]);

  const unit = profile?.weight_unit ?? "lbs";
  const firstName = profile?.display_name?.split(" ")[0];
  const thisWeek = weeks[weeks.length - 1];
  const lastWeek = weeks[weeks.length - 2];
  const change = lastWeek.volume > 0 ? Math.round((thisWeek.volume / lastWeek.volume - 1) * 100) : null;
  const streak = weekStreak(history.map((s) => s.completed_at));
  const improvedLifts = latestRecordPerLift(records).filter((r) => weeksAgo(r.achievedAt) < 4);
  const nextDay = program ? pickNextDay(program.workout_days, history.at(-1)?.day_id) : null;
  const activeDay = program?.workout_days.find((d) => d.id === activeSession?.day_id);

  return (
    <Page>
      <PageHeader
        title={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        description={program ? `Training ${program.name}` : "Pick a program to get started"}
        actions={
          <LinkButton href="/coach" variant="outline">
            <MessageSquare aria-hidden /> Ask the coach
          </LinkButton>
        }
      />

      <div className="space-y-8">
        {activeSession ? (
          <ActiveSessionBanner
            sessionId={activeSession.id}
            dayName={activeDay?.name ?? "Workout"}
            startedAt={activeSession.started_at}
            setCount={activeSession.session_sets.length}
          />
        ) : nextDay && nextDay.workout_exercises.length > 0 ? (
          <section
            aria-label="Next workout"
            className="grid gap-6 rounded-xl border border-primary/40 p-5 md:grid-cols-[1fr_1.2fr] md:p-7"
            style={{ background: "var(--gradient-accent), var(--card)" }}
          >
            <div className="flex flex-col items-start">
              <div className="text-xs font-medium text-primary-tint">Next workout</div>
              <h2 className="tight-hero mt-2 text-4xl font-light">{nextDay.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {plural(nextDay.workout_exercises.length, "exercise")} · about{" "}
                {estimateMinutes(nextDay.workout_exercises)} min
              </p>
              <div className="mt-6 flex flex-wrap gap-2 md:mt-auto md:pt-6">
                <StartWorkoutButton dayId={nextDay.id} size="lg" />
                <LinkButton href="/track" variant="ghost" size="lg">
                  Pick another day
                </LinkButton>
              </div>
            </div>
            <ul className="divide-y divide-border self-center text-sm">
              {nextDay.workout_exercises.slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span className="truncate">{e.exercise_name}</span>
                  <span className="tnum shrink-0 text-muted-foreground">
                    {e.target_sets} × {e.target_reps}
                  </span>
                </li>
              ))}
              {nextDay.workout_exercises.length > 5 && (
                <li className="py-2.5 text-muted-foreground">
                  and {nextDay.workout_exercises.length - 5} more
                </li>
              )}
            </ul>
          </section>
        ) : program ? (
          <EmptyState
            icon={ClipboardList}
            title={`${program.name} needs some exercises`}
            description="Add training days and exercises, then your next workout will show up here."
            action={<LinkButton href={`/program/${program.id}`}>Set up the program</LinkButton>}
          />
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="Start with a program"
            description="Pick a proven split, or have the coach build one around your week."
            action={
              <>
                <LinkButton href="/program/templates">Browse templates</LinkButton>
                <LinkButton href={`/coach?q=${encodeURIComponent(COACH_PROMPTS[2])}`} variant="outline">
                  Ask the coach
                </LinkButton>
              </>
            }
          />
        )}

        <section aria-label="This week" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <StatCard
            label="Workouts, last 7 days"
            value={thisWeek.sessions}
            unit={profile?.workouts_per_week ? `of ${profile.workouts_per_week}` : undefined}
          />
          <StatCard
            label="Volume, last 7 days"
            value={formatVolume(thisWeek.volume)}
            unit={unit}
            hint={
              change === null ? undefined : (
                <>
                  <span className={change >= 0 ? "text-positive" : "text-warning"}>
                    {change >= 0 ? "+" : ""}
                    {change}%
                  </span>{" "}
                  on the week before
                </>
              )
            }
          />
          <StatCard label="Streak" value={streak} unit={streak === 1 ? "week" : "weeks"} />
          <StatCard label="Lifts improved, last 4 weeks" value={improvedLifts.length} />
        </section>

        {history.length > 0 && (
          <>
            <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
              <Panel>
                <SectionTitle>Weekly volume</SectionTitle>
                <VolumeChart data={weeks} unit={unit} />
              </Panel>
              <Panel>
                <SectionTitle>Latest records</SectionTitle>
                {records.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Beat a previous best and it will show up here.
                  </p>
                ) : (
                  <ul className="divide-y divide-border">
                    {latestRecordPerLift(records)
                      .toSorted((a, b) => b.e1rm - a.e1rm)
                      .slice(0, 4)
                      .map((r) => (
                        <li key={r.exerciseName} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                          <Trophy className="size-4 shrink-0 text-warning" aria-hidden />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm">{r.exerciseName}</div>
                            <div className="text-xs text-muted-foreground">
                              <LocalDate iso={r.achievedAt} format="short" />
                            </div>
                          </div>
                          <div className="tnum shrink-0 text-right text-sm">
                            {r.weight} × {r.reps}
                            <div className="text-xs text-positive">+{r.e1rm - r.previousE1rm} est. 1RM</div>
                          </div>
                        </li>
                      ))}
                  </ul>
                )}
              </Panel>
            </div>

            <section>
              <SectionTitle
                action={
                  <Link href="/insights?tab=history" className="text-sm text-primary-tint hover:underline">
                    View all
                  </Link>
                }
              >
                Recent workouts
              </SectionTitle>
              <SessionList sessions={sessions} unit={unit} />
            </section>
          </>
        )}

        <section>
          <SectionTitle>Ask the coach</SectionTitle>
          <div className="grid gap-3 md:grid-cols-3">
            {COACH_PROMPTS.map((prompt) => (
              <Link
                key={prompt}
                href={`/coach?q=${encodeURIComponent(prompt)}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-sm transition-colors hover:border-primary/50"
              >
                {prompt}
                <ArrowRight
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary-tint"
                  aria-hidden
                />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </Page>
  );
}

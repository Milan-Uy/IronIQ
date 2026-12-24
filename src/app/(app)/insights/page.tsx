import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Overview } from "@/components/insights/overview";
import { SessionHistory } from "@/components/insights/session-list";
import { Page, PageHeader } from "@/components/page";
import { LinkButton } from "@/components/ui/link-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getCompletedSessions,
  getProgressionForExercise,
  getRecentExerciseNames,
  getVolumeByMuscleGroup,
  getVolumeByWeek,
} from "@/lib/supabase/insights";
import { getProfile, getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Insights" };

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [user, { tab }] = await Promise.all([getUser(), searchParams]);
  if (!user) return null;

  const [profile, sessions, weeklyVolume, muscleBalance, exerciseNames] = await Promise.all([
    getProfile(),
    getCompletedSessions(user.id, 20),
    getVolumeByWeek(user.id, 8),
    getVolumeByMuscleGroup(user.id, 30),
    getRecentExerciseNames(user.id),
  ]);
  const progression = exerciseNames.length > 0 ? await getProgressionForExercise(user.id, exerciseNames[0]) : [];
  const unit = profile?.weight_unit ?? "lbs";

  return (
    <Page>
      <PageHeader title="Insights" description="How your strength and volume are moving" />
      {sessions.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No workouts yet"
          description="Finish your first workout and your strength trend, weekly volume and muscle balance start here."
          action={<LinkButton href="/track">Start a workout</LinkButton>}
        />
      ) : (
        <Tabs defaultValue={tab === "history" ? "history" : "overview"}>
          <TabsList className="mb-4 group-data-horizontal/tabs:h-10">
            <TabsTrigger value="overview" className="px-4">Overview</TabsTrigger>
            <TabsTrigger value="history" className="px-4">History</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <Overview
              weeklyVolume={weeklyVolume}
              muscleBalance={muscleBalance}
              exerciseNames={exerciseNames}
              progression={progression}
              unit={unit}
            />
          </TabsContent>
          <TabsContent value="history">
            <SessionHistory initialSessions={sessions} unit={unit} />
          </TabsContent>
        </Tabs>
      )}
    </Page>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SessionDetailView } from "@/components/insights/session-detail-view";
import { getPersonalRecords, getSessionDetail } from "@/lib/supabase/insights";
import { getProfile, getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Workout" };

export default async function InsightsSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ finished?: string }>;
}) {
  const [{ sessionId }, { finished }, user] = await Promise.all([params, searchParams, getUser()]);
  if (!user) return null;

  const [session, records, profile] = await Promise.all([
    getSessionDetail(sessionId),
    getPersonalRecords(user.id),
    getProfile(),
  ]);
  if (!session?.completed_at) notFound();

  return (
    <SessionDetailView
      session={session}
      records={records.filter((r) => r.sessionId === sessionId)}
      unit={profile?.weight_unit ?? "lbs"}
      justFinished={finished === "1"}
    />
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProgram } from "@/lib/supabase/programs";
import { DayDetailClient } from "./day-detail-client";

export const metadata: Metadata = { title: "Training day" };

export default async function DayDetailPage({
  params,
}: {
  params: Promise<{ id: string; dayId: string }>;
}) {
  const { id, dayId } = await params;
  const program = await getProgram(id).catch(() => null);
  const day = program?.workout_days.find((d) => d.id === dayId);
  if (!program || !day) notFound();

  return <DayDetailClient program={program} day={day} />;
}

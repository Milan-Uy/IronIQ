import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProgram } from "@/lib/supabase/programs";
import { ProgramDetailClient } from "./program-detail-client";

export const metadata: Metadata = { title: "Program" };

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const program = await getProgram(id).catch(() => null);
  if (!program) notFound();

  return <ProgramDetailClient program={program} />;
}

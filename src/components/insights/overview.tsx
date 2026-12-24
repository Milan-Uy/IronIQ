import { Panel, SectionTitle } from "@/components/page";
import type { ExerciseProgression, MuscleVolume, WeeklyVolume } from "@/lib/supabase/insights";
import { VolumeChart } from "./charts";
import { MuscleBalance } from "./muscle-balance";
import { ProgressionCard } from "./progression-card";

export function Overview({
  weeklyVolume,
  muscleBalance,
  exerciseNames,
  progression,
  unit,
}: {
  weeklyVolume: WeeklyVolume[];
  muscleBalance: MuscleVolume[];
  exerciseNames: string[];
  progression: ExerciseProgression[];
  unit: string;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {exerciseNames.length > 0 && (
        <Panel className="min-w-0 lg:col-span-2">
          <ProgressionCard exerciseNames={exerciseNames} initialData={progression} unit={unit} />
        </Panel>
      )}
      <Panel className="min-w-0">
        <SectionTitle>Weekly volume</SectionTitle>
        <VolumeChart data={weeklyVolume} unit={unit} height={280} />
      </Panel>
      <Panel className="min-w-0">
        <SectionTitle action={<span className="text-xs text-muted-foreground">Sets, last 30 days</span>}>
          Muscle balance
        </SectionTitle>
        {muscleBalance.length > 0 ? (
          <MuscleBalance data={muscleBalance} />
        ) : (
          <p className="text-sm text-muted-foreground">Nothing logged in the last 30 days.</p>
        )}
      </Panel>
    </div>
  );
}

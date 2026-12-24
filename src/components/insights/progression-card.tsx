"use client";

import { useState, useTransition } from "react";
import { fetchProgressionData } from "@/app/(app)/insights/actions";
import { SectionTitle } from "@/components/page";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ExerciseProgression } from "@/lib/supabase/insights";
import { cn } from "@/lib/utils";
import { ProgressionChart } from "./charts";

export function ProgressionCard({
  exerciseNames,
  initialData,
  unit,
}: {
  /** At least one; `initialData` belongs to the first. */
  exerciseNames: string[];
  initialData: ExerciseProgression[];
  unit: string;
}) {
  const [selected, setSelected] = useState(exerciseNames[0]);
  const [data, setData] = useState(initialData);
  const [isPending, startTransition] = useTransition();

  function handleSelect(name: string | null) {
    if (!name) return;
    setSelected(name);
    startTransition(async () => {
      setData(await fetchProgressionData(name));
    });
  }

  const first = data[0]?.e1rm ?? 0;
  const latest = data.at(-1)?.e1rm ?? 0;
  const gain = latest - first;

  return (
    <>
      <SectionTitle
        action={
          <Select value={selected} onValueChange={handleSelect}>
            <SelectTrigger className="h-9 w-56 max-w-[60vw]" aria-label="Exercise">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {exerciseNames.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      >
        Strength trend
      </SectionTitle>
      <div className={cn("transition-opacity", isPending && "opacity-50")} aria-busy={isPending}>
        {latest > 0 ? (
          <>
            <div className="mb-3 flex items-baseline gap-3">
              <span className="tnum text-[32px] leading-none font-light tracking-tight">
                {latest}
                <span className="ml-1.5 text-sm font-normal tracking-normal text-muted-foreground">{unit} est. 1RM</span>
              </span>
              {data.length > 1 && (
                <span className={cn("tnum text-sm", gain >= 0 ? "text-positive" : "text-warning")}>
                  {gain >= 0 ? "+" : ""}
                  {gain} over {data.length} sessions
                </span>
              )}
            </div>
            <ProgressionChart data={data} unit={unit} />
          </>
        ) : (
          <p className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
            {selected} is logged without added weight, so there&apos;s no 1RM to estimate.
          </p>
        )}
      </div>
    </>
  );
}

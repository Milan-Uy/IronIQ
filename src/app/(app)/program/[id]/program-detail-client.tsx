"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createDay, deleteProgram, setActiveProgram, updateProgram } from "@/app/(app)/program/actions";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EditableTitle } from "@/components/editable-title";
import { Page, PageHeader, Panel, SectionTitle } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinkButton } from "@/components/ui/link-button";
import { DayCard } from "@/components/workout/day-card";
import { MuscleGroupBadge } from "@/components/workout/muscle-group-badge";
import { ActiveBadge } from "@/components/workout/program-card";
import { plural, SPLIT_LABELS } from "@/lib/format";
import type { ProgramWithDays } from "@/lib/supabase/programs";
import { cn } from "@/lib/utils";

const ALL_MUSCLES = [
  "chest", "back", "shoulders", "biceps", "triceps",
  "quads", "hamstrings", "glutes", "calves", "core",
];

export function ProgramDetailClient({ program }: { program: ProgramWithDays }) {
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [addingDay, setAddingDay] = useState(false);

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteProgram(program.id);
      if (result?.error) toast.error(result.error);
    });
  }

  function handleSetActive() {
    startTransition(async () => {
      const result = await setActiveProgram(program.id);
      if (result?.error) toast.error(result.error);
      else toast.success(`${program.name} is now your active program`);
    });
  }

  return (
    <Page>
      <PageHeader
        back={{ href: "/program", label: "Programs" }}
        title={
          <EditableTitle
            value={program.name}
            label="Rename program"
            onSave={(name) => updateProgram(program.id, { name })}
          />
        }
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {SPLIT_LABELS[program.split_type] ?? program.split_type} · {plural(program.days_per_week, "day")} a week
            {program.is_active && <ActiveBadge />}
          </span>
        }
        actions={
          <>
            {program.is_active ? (
              <LinkButton href="/track">Start a workout</LinkButton>
            ) : (
              <Button onClick={handleSetActive} disabled={isPending}>
                Make active
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive"
              aria-label="Delete program"
              onClick={() => setConfirming(true)}
              disabled={isPending}
            >
              <Trash2 aria-hidden />
            </Button>
          </>
        }
      />

      <SectionTitle>Training days</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {program.workout_days.map((day) => (
          <DayCard key={day.id} day={day} programId={program.id} />
        ))}
        {addingDay ? (
          <AddDayForm programId={program.id} onClose={() => setAddingDay(false)} />
        ) : (
          <button
            type="button"
            onClick={() => setAddingDay(true)}
            className="flex min-h-28 items-center justify-center gap-2 rounded-xl border border-dashed border-input p-5 text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
          >
            <Plus className="size-4" aria-hidden /> Add day
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete ${program.name}?`}
        description="This also deletes its training days and every workout you logged with it. You can't undo this."
        confirmLabel="Delete program"
        onConfirm={handleDelete}
      />
    </Page>
  );
}

function AddDayForm({ programId, onClose }: { programId: string; onClose: () => void }) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [muscles, setMuscles] = useState<string[]>([]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    startTransition(async () => {
      const result = await createDay(programId, name.trim(), muscles);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`Added ${name.trim()}`);
      onClose();
    });
  }

  return (
    <Panel>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="day-name">Day name</Label>
          <Input
            id="day-name"
            placeholder="Push, Upper A…"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Target muscles</legend>
          <div className="flex flex-wrap gap-1.5">
            {ALL_MUSCLES.map((muscle) => {
              const on = muscles.includes(muscle);
              return (
                <button
                  key={muscle}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setMuscles((prev) => (on ? prev.filter((m) => m !== muscle) : [...prev, muscle]))}
                >
                  <MuscleGroupBadge muscle={muscle} className={cn("py-1.5", on ? "ring-1 ring-current" : "opacity-60")} />
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit" disabled={isPending || !name.trim()}>
            {isPending ? "Adding…" : "Add day"}
          </Button>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Panel>
  );
}

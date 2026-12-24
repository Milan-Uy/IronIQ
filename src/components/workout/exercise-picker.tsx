"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { searchExercises, type MuscleGroup } from "@/lib/exercises";

const MUSCLE_FILTERS: { value: MuscleGroup | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "chest", label: "Chest" },
  { value: "back", label: "Back" },
  { value: "shoulders", label: "Shoulders" },
  { value: "biceps", label: "Biceps" },
  { value: "triceps", label: "Triceps" },
  { value: "quads", label: "Quads" },
  { value: "hamstrings", label: "Hamstrings" },
  { value: "glutes", label: "Glutes" },
  { value: "calves", label: "Calves" },
  { value: "core", label: "Core" },
];

export function ExercisePicker({
  onSelect,
  label = "Add exercise",
}: {
  onSelect: (name: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MuscleGroup | "all">("all");
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState("");

  const results = searchExercises(query, filter === "all" ? undefined : filter);

  function handleSelect(name: string) {
    onSelect(name);
    setOpen(false);
    setQuery("");
    setFilter("all");
    setCustomMode(false);
    setCustomName("");
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-input p-4 text-sm text-muted-foreground transition-colors hover:border-ring hover:text-foreground">
        <Plus className="size-4" aria-hidden /> {label}
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="mx-auto max-w-2xl rounded-t-2xl bg-popover data-[side=bottom]:h-[85dvh]"
      >
        <SheetHeader>
          <SheetTitle>Add exercise</SheetTitle>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 pb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search exercises"
              aria-label="Search exercises"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 pl-9"
            />
          </div>

          <div className="flex gap-1.5 flex-wrap">
            {MUSCLE_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                  filter === f.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {results.map((exercise) => (
              <button
                key={exercise.id}
                onClick={() => handleSelect(exercise.name)}
                className="w-full flex items-center justify-between rounded-lg px-2.5 py-2.5 hover:bg-accent transition-colors"
              >
                <div className="text-left">
                  <div className="text-sm">{exercise.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {exercise.muscleGroup} · {exercise.equipment}
                  </div>
                </div>
                <Plus className="size-4 text-primary-tint" aria-hidden />
              </button>
            ))}
            {results.length === 0 && !customMode && (
              <p className="text-center text-muted-foreground text-sm py-4">
                Nothing matches. Add it as a custom exercise below.
              </p>
            )}
          </div>

          <div className="border-t border-border pt-3">
            {customMode ? (
              <div className="flex gap-2">
                <Input
                  placeholder="Exercise name"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && customName.trim()) {
                      handleSelect(customName.trim());
                    }
                  }}
                  autoFocus
                />
                <Button
                  size="sm"
                  onClick={() => {
                    if (customName.trim()) handleSelect(customName.trim());
                  }}
                  disabled={!customName.trim()}
                >
                  Add
                </Button>
              </div>
            ) : (
              <button
                onClick={() => setCustomMode(true)}
                className="w-full py-1 text-center text-sm text-primary-tint"
              >
                Add a custom exercise
              </button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

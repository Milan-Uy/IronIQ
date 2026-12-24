"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OptionGroup } from "@/components/ui/option-group";
import { SPLIT_LABELS } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

const GOALS = [
  { value: "hypertrophy", label: "Build muscle" },
  { value: "strength", label: "Get stronger" },
  { value: "general", label: "General fitness" },
];
const LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];
const SPLITS = Object.entries(SPLIT_LABELS).map(([value, label]) => ({ value, label }));
const DAYS = [1, 2, 3, 4, 5, 6, 7].map((d) => ({ value: String(d), label: String(d) }));
const UNITS = [
  { value: "lbs", label: "Pounds (lbs)" },
  { value: "kg", label: "Kilograms (kg)" },
];

export function ProfileForm({ userId, profile }: { userId: string; profile: Profile | null }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    // Unpicked options are missing from the form, which the table stores as null.
    const value = (key: string) => (form.get(key) as string | null)?.trim() || null;
    setSaving(true);
    const { error } = await createClient().from("profiles").upsert({
      id: userId,
      display_name: value("display_name"),
      fitness_goal: value("fitness_goal"),
      experience_level: value("experience_level"),
      preferred_split: value("preferred_split"),
      workouts_per_week: value("workouts_per_week") ? Number(value("workouts_per_week")) : null,
      weight_unit: value("weight_unit") ?? "lbs",
      updated_at: new Date().toISOString(),
    });
    setSaving(false);
    if (error) {
      toast.error("Your profile wasn't saved. Try again.");
      return;
    }
    toast.success("Profile saved");
    router.refresh();
  }

  return (
    <Panel>
      <form onSubmit={handleSubmit} className="space-y-7">
        <p className="text-sm text-muted-foreground">The coach reads this before it answers you.</p>
        <div className="space-y-2">
          <Label htmlFor="display_name">Name</Label>
          <Input
            id="display_name"
            name="display_name"
            className="h-10"
            maxLength={60}
            autoComplete="name"
            defaultValue={profile?.display_name ?? ""}
          />
        </div>
        <OptionGroup legend="Goal" name="fitness_goal" options={GOALS} defaultValue={profile?.fitness_goal ?? undefined} className="grid-cols-3" />
        <OptionGroup legend="Experience" name="experience_level" options={LEVELS} defaultValue={profile?.experience_level ?? undefined} className="grid-cols-3" />
        <OptionGroup legend="Preferred split" name="preferred_split" options={SPLITS} defaultValue={profile?.preferred_split ?? undefined} className="grid-cols-3" />
        <OptionGroup legend="Workouts a week" name="workouts_per_week" options={DAYS} defaultValue={profile?.workouts_per_week?.toString()} className="grid-cols-7" />
        <div>
          <OptionGroup legend="Weight unit" name="weight_unit" options={UNITS} defaultValue={profile?.weight_unit ?? "lbs"} className="grid-cols-2" />
          <p className="mt-2 text-xs text-muted-foreground">
            Changes the label only. Weights you&apos;ve already logged aren&apos;t converted.
          </p>
        </div>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save profile"}
        </Button>
      </form>
    </Panel>
  );
}

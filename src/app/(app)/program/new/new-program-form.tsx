"use client";

import { useActionState } from "react";
import { createProgram } from "@/app/(app)/program/actions";
import { Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OptionGroup } from "@/components/ui/option-group";
import { SPLIT_LABELS } from "@/lib/format";

const SPLITS = Object.entries(SPLIT_LABELS).map(([value, label]) => ({ value, label }));
const DAYS = [1, 2, 3, 4, 5, 6, 7].map((d) => ({ value: String(d), label: String(d) }));

export function NewProgramForm() {
  const [state, formAction, isPending] = useActionState(createProgram, null);

  return (
    <Panel>
      <form action={formAction} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" className="h-10" placeholder="Winter strength block" maxLength={100} required />
        </div>
        <OptionGroup legend="Split" name="splitType" options={SPLITS} defaultValue="ppl" className="sm:grid-cols-3" />
        <OptionGroup legend="Days a week" name="daysPerWeek" options={DAYS} defaultValue="3" className="grid-cols-7" />
        {state?.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={isPending}>
          {isPending ? "Creating…" : "Create program"}
        </Button>
      </form>
    </Panel>
  );
}

"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { adoptTemplate } from "@/app/(app)/program/actions";
import { Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import type { WorkoutTemplate } from "@/lib/templates/types";

export function TemplateCard({ template }: { template: WorkoutTemplate }) {
  const [isPending, startTransition] = useTransition();

  function handleAdopt() {
    startTransition(async () => {
      const result = await adoptTemplate(template.key);
      if (result?.error) toast.error(result.error);
    });
  }

  return (
    <Panel className="flex flex-col">
      <h2 className="tight-display text-lg font-normal">{template.name}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{template.description}</p>
      <ul className="mt-4 mb-6 divide-y divide-border text-sm">
        {template.days.map((d) => (
          <li key={d.name} className="flex justify-between gap-3 py-2">
            {d.name}
            <span className="tnum text-muted-foreground">{d.exercises.length} exercises</span>
          </li>
        ))}
      </ul>
      <Button
        variant="secondary"
        className="mt-auto w-full"
        onClick={handleAdopt}
        disabled={isPending}
        aria-label={`Use template: ${template.name}`}
      >
        {isPending ? "Adding…" : "Use template"}
      </Button>
    </Panel>
  );
}

"use client";

import Link from "next/link";
import type { DynamicToolUIPart, ToolUIPart } from "ai";
import { ArrowRight, Check, Dumbbell, Loader2, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { plural } from "@/lib/format";

type ToolPart = ToolUIPart | DynamicToolUIPart;

interface ProgramInput {
  name: string;
  daysPerWeek: number;
  days: { name: string; exercises: { name: string; sets: number; reps: string }[] }[];
}
interface ModifyInput {
  exerciseName?: string;
  fields: { exercise_name?: string; target_sets?: number; target_reps?: string; rest_seconds?: number; notes?: string };
}
interface AddInput {
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
}
interface ToolOutput {
  success?: boolean;
  programId?: string;
  error?: string;
  message?: string;
  originalExercise?: string;
  alternatives?: { name: string; equipment: string }[];
}

const COPY: Record<string, { ask: string; working: string; done: string; failed: string }> = {
  create_program: {
    ask: "Create this program?",
    working: "Building your program",
    done: "Program created and set as active",
    failed: "The program wasn't created",
  },
  modify_exercise: {
    ask: "Make this change?",
    working: "Updating your program",
    done: "Exercise updated",
    failed: "The exercise wasn't changed",
  },
  add_exercise_to_day: {
    ask: "Add this exercise?",
    working: "Updating your program",
    done: "Exercise added",
    failed: "The exercise wasn't added",
  },
  suggest_alternative: {
    ask: "",
    working: "Looking for alternatives",
    done: "",
    failed: "Couldn't look up alternatives",
  },
};

/** Exactly what will change, so approving is an informed choice. */
function Proposal({ name, input }: { name: string; input: unknown }) {
  if (name === "create_program") {
    const { name: title, daysPerWeek, days } = input as ProgramInput;
    return (
      <>
        <p className="text-sm">
          <span className="font-medium">{title}</span>
          <span className="text-muted-foreground"> · {plural(daysPerWeek, "day")} a week</span>
        </p>
        <div className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {days.map((day, i) => (
            <div key={i}>
              <p className="mb-1 text-xs text-muted-foreground">{day.name}</p>
              <ul className="space-y-0.5 text-sm">
                {day.exercises.map((e, j) => (
                  <li key={j} className="flex justify-between gap-3">
                    <span className="min-w-0 truncate">{e.name}</span>
                    <span className="tnum shrink-0 text-muted-foreground">
                      {e.sets} × {e.reps}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </>
    );
  }
  if (name === "modify_exercise") {
    const { exerciseName, fields } = input as ModifyInput;
    const changes = [
      fields.exercise_name && `Swap to ${fields.exercise_name}`,
      fields.target_sets !== undefined && plural(fields.target_sets, "set"),
      fields.target_reps && `${fields.target_reps} reps`,
      fields.rest_seconds !== undefined && `${fields.rest_seconds}s rest`,
      fields.notes && `Note: ${fields.notes}`,
    ].filter(Boolean);
    return (
      <p className="text-sm">
        <span className="font-medium">{exerciseName ?? "Exercise"}</span>
        <span className="text-muted-foreground"> → {changes.join(", ")}</span>
      </p>
    );
  }
  if (name === "add_exercise_to_day") {
    const e = input as AddInput;
    return (
      <p className="text-sm">
        <span className="font-medium">{e.name}</span>
        <span className="tnum text-muted-foreground">
          {" "}· {e.sets} × {e.reps} · {e.restSeconds}s rest
        </span>
      </p>
    );
  }
  return null;
}

function Reason({ input }: { input: unknown }) {
  // The model sometimes cites its knowledge base ("[2, 3]"), but the card has no source list.
  const reason = (input as { reason?: string }).reason?.replace(/\s*\[\d+(?:,\s*\d+)*\]/g, "");
  if (!reason) return null;
  return (
    <p className="mt-4 border-t border-border pt-3 text-sm leading-relaxed text-muted-foreground">
      <span className="font-medium text-foreground">Why: </span>
      {reason}
    </p>
  );
}

export function ToolCard({
  name,
  part,
  onRespond,
}: {
  name: string;
  part: ToolPart;
  onRespond: (approvalId: string, approved: boolean) => void;
}) {
  const copy = COPY[name];
  if (!copy) return null;

  if (part.state === "approval-requested") {
    return (
      <div className="animate-rise overflow-hidden rounded-xl border border-primary/50 bg-card">
        <div className="p-4 md:p-5">
          <p className="mb-3 text-sm text-primary-tint">{copy.ask}</p>
          <Proposal name={name} input={part.input} />
          <Reason input={part.input} />
        </div>
        <div className="flex gap-2 border-t border-border bg-muted/40 px-4 py-3 md:px-5">
          <Button size="sm" onClick={() => onRespond(part.approval.id, true)}>
            <Check aria-hidden /> Approve
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onRespond(part.approval.id, false)}>
            Decline
          </Button>
        </div>
      </div>
    );
  }

  if (part.state === "output-denied" || (part.state === "approval-responded" && !part.approval.approved)) {
    return (
      <Status icon={<X className="size-4 text-muted-foreground" aria-hidden />}>
        <span className="text-muted-foreground">Declined. Nothing was changed.</span>
      </Status>
    );
  }

  if (part.state === "output-available") {
    const output = part.output as ToolOutput;
    if (name === "suggest_alternative") {
      if (!output.alternatives?.length) return null;
      return (
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="mb-2 text-xs text-muted-foreground">Instead of {output.originalExercise}</p>
          <ul className="divide-y divide-border">
            {output.alternatives.map((alt) => (
              <li key={alt.name} className="flex items-center gap-3 py-2 text-sm">
                <Dumbbell className="size-4 text-primary-tint" aria-hidden />
                {alt.name}
                <span className="ml-auto text-xs text-muted-foreground capitalize">{alt.equipment}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    }
    if (output.success) {
      return (
        <Status icon={<Check className="size-4 text-positive" aria-hidden />}>
          {copy.done}
          <Link
            href={output.programId ? `/program/${output.programId}` : "/program"}
            className="ml-auto inline-flex items-center gap-1 text-primary-tint hover:underline"
          >
            View <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </Status>
      );
    }
  }

  if (part.state === "output-available" || part.state === "output-error") {
    return (
      <Status icon={<TriangleAlert className="size-4 text-destructive" aria-hidden />}>
        {copy.failed}. Ask the coach to try again.
      </Status>
    );
  }

  return (
    <Status icon={<Loader2 className="size-4 animate-spin text-primary-tint" aria-hidden />}>
      <span className="text-muted-foreground">{copy.working}…</span>
    </Status>
  );
}

function Status({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
      {icon}
      {children}
    </div>
  );
}

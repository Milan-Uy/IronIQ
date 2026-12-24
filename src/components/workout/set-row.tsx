"use client";

import { useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { deleteSet, logSet } from "@/app/(app)/track/actions";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Database } from "@/types/database";

type LoggedSet = Database["public"]["Tables"]["session_sets"]["Row"];

const text = (n: number | null | undefined) => (n == null ? "" : String(n));

/**
 * One set. The check button logs it, using last time's numbers for anything left blank,
 * so repeating a set is one tap. Tapping it again clears the set.
 */
export function SetRow({
  sessionId,
  exerciseName,
  setNumber,
  saved,
  previous,
  onChange,
}: {
  sessionId: string;
  exerciseName: string;
  setNumber: number;
  saved?: LoggedSet;
  previous?: LoggedSet;
  onChange: (logged: boolean) => void;
}) {
  const [weight, setWeight] = useState(text(saved?.weight));
  const [reps, setReps] = useState(text(saved?.reps));
  const [rpe, setRpe] = useState(text(saved?.rpe));
  // What the server has, as typed. Null until the set is logged.
  const [stored, setStored] = useState(saved ? { weight, reps, rpe } : null);
  const [busy, setBusy] = useState(false);
  // State lags a render behind; the ref stops a blur and a click from both saving.
  const inFlight = useRef(false);

  const logged = stored !== null;
  const edited = logged && (stored.weight !== weight || stored.reps !== reps || stored.rpe !== rpe);

  async function run(action: () => Promise<{ error?: string }>, onDone: () => void) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const result = await action();
      if (result.error) toast.error(result.error);
      else onDone();
    } catch {
      toast.error("Couldn't reach the server. Your numbers are still here, so try again.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  function save(next: { weight: string; reps: string; rpe: string }) {
    const w = parseFloat(next.weight);
    const r = Number(next.reps);
    const e = next.rpe === "" ? null : parseFloat(next.rpe);
    if (!(w >= 0 && w <= 1000) || !(Number.isInteger(r) && r >= 1 && r <= 100)) {
      toast.error("Enter a weight and a whole number of reps");
      return;
    }
    if (e !== null && !(e >= 1 && e <= 10)) {
      toast.error("RPE goes from 1 to 10");
      return;
    }
    setWeight(next.weight);
    setReps(next.reps);
    void run(
      () => logSet(sessionId, exerciseName, setNumber, w, r, e),
      () => {
        setStored(next);
        // Correcting a logged set shouldn't restart the rest timer.
        if (!logged) onChange(true);
      }
    );
  }

  function handleCheck() {
    if (logged && !edited) {
      void run(
        () => deleteSet(sessionId, exerciseName, setNumber),
        () => {
          setStored(null);
          onChange(false);
        }
      );
      return;
    }
    save({ weight: weight || text(previous?.weight), reps: reps || text(previous?.reps), rpe });
  }

  // New sets wait for the check. Corrections to a logged set save when you leave the row.
  function handleBlur(e: React.FocusEvent<HTMLDivElement>) {
    if (edited && !e.currentTarget.contains(e.relatedTarget)) save({ weight, reps, rpe });
  }

  const field = (value: string, set: (v: string) => void) => ({
    type: "number",
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(e.target.value),
    className: "tnum h-11 [appearance:textfield] text-center [&::-webkit-inner-spin-button]:appearance-none",
  });

  return (
    <div
      onBlur={handleBlur}
      className={cn(
        "grid grid-cols-[1.25rem_1fr_1fr_1fr_2.75rem] items-center gap-2 rounded-lg transition-opacity",
        logged && !edited && "opacity-75"
      )}
    >
      <span className="tnum text-center text-sm text-muted-foreground">{setNumber}</span>
      <Input
        {...field(weight, setWeight)}
        inputMode="decimal"
        min={0}
        aria-label={`Set ${setNumber} weight`}
        placeholder={text(previous?.weight) || "–"}
      />
      <Input
        {...field(reps, setReps)}
        inputMode="numeric"
        min={1}
        aria-label={`Set ${setNumber} reps`}
        placeholder={text(previous?.reps) || "–"}
      />
      <Input
        {...field(rpe, setRpe)}
        inputMode="decimal"
        min={1}
        max={10}
        step={0.5}
        aria-label={`Set ${setNumber} RPE, optional`}
        placeholder="–"
      />
      <button
        type="button"
        aria-pressed={logged}
        aria-label={logged ? `Clear set ${setNumber}` : `Log set ${setNumber}`}
        // Keep focus in the field so its blur-save doesn't race this click.
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleCheck}
        disabled={busy}
        className={cn(
          "flex size-11 items-center justify-center rounded-lg border transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          logged
            ? "border-transparent bg-[var(--sh-lavender)] text-[var(--sh-cream-ink)]"
            : "border-input text-muted-foreground hover:border-[var(--sh-lavender)] hover:text-foreground"
        )}
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <Check key={String(logged)} className={cn("size-4", logged && "animate-pop")} strokeWidth={2.5} aria-hidden />
        )}
      </button>
    </div>
  );
}

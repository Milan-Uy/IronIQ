"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, StickyNote } from "lucide-react";
import { toast } from "sonner";
import { discardSession, finishSession, updateSessionNotes } from "@/app/(app)/track/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useNow } from "@/hooks/use-now";
import { formatClock, plural } from "@/lib/format";

export function SessionHeader({
  sessionId,
  dayName,
  startedAt,
  initialNotes,
  doneSets,
  totalSets,
}: {
  sessionId: string;
  dayName: string;
  startedAt: string;
  initialNotes: string | null;
  doneSets: number;
  totalSets: number;
}) {
  const now = useNow();
  const [showNotes, setShowNotes] = useState(!!initialNotes);
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [savedNotes, setSavedNotes] = useState(initialNotes ?? "");
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const remaining = totalSets - doneSets;

  function handleFinish() {
    startTransition(async () => {
      const result = await finishSession(sessionId);
      if (result?.error) toast.error(result.error);
    });
  }

  function handleDiscard() {
    startTransition(async () => {
      const result = await discardSession(sessionId);
      if (result?.error) toast.error(result.error);
    });
  }

  async function handleNotesBlur() {
    if (notes === savedNotes) return;
    const result = await updateSessionNotes(sessionId, notes);
    if (result?.error) toast.error(result.error);
    else setSavedNotes(notes);
  }

  return (
    <div className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto max-w-2xl px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/dashboard"
              aria-label="Leave workout, it stays open"
              className="-ml-2 p-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-5" aria-hidden />
            </Link>
            <div className="min-w-0">
              <h1 className="track-display truncate text-xl">{dayName}</h1>
              <div className="tnum mt-1 text-xs text-muted-foreground">
                <span className="text-[var(--sh-lavender)]">
                  {now === null ? "–:––" : formatClock((now - new Date(startedAt).getTime()) / 1000)}
                </span>{" "}
                · {doneSets} of {totalSets} sets
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Workout notes"
              aria-expanded={showNotes}
              onClick={() => setShowNotes((v) => !v)}
            >
              <StickyNote aria-hidden />
            </Button>
            <Button className="track-cream-btn" onClick={() => setConfirming(true)}>
              Finish
            </Button>
          </div>
        </div>
        {showNotes && (
          <Textarea
            className="mt-3 resize-none"
            aria-label="Workout notes"
            placeholder="How did it feel?"
            maxLength={2000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={handleNotesBlur}
            rows={2}
          />
        )}
      </div>
      <div className="h-0.5 bg-border" role="progressbar" aria-label="Sets logged" aria-valuenow={doneSets} aria-valuemin={0} aria-valuemax={totalSets}>
        <div
          className="h-full origin-left bg-[var(--sh-lavender)] transition-transform duration-500"
          style={{ transform: `scaleX(${totalSets > 0 ? doneSets / totalSets : 0})` }}
        />
      </div>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{doneSets === 0 ? "Nothing logged yet" : `Finish ${dayName}?`}</DialogTitle>
            <DialogDescription>
              {doneSets === 0
                ? "Log at least one set to finish, or discard this workout."
                : remaining > 0
                  ? `You've logged ${plural(doneSets, "set")}. The ${remaining} you skipped won't be counted.`
                  : `All ${doneSets} sets logged.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="destructive" onClick={handleDiscard} disabled={isPending}>
              Discard workout
            </Button>
            {doneSets > 0 && (
              <Button onClick={handleFinish} disabled={isPending}>
                {isPending ? "Saving…" : "Finish workout"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

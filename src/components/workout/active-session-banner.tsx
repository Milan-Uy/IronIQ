"use client";

import { ArrowRight } from "lucide-react";
import { LinkButton } from "@/components/ui/link-button";
import { useNow } from "@/hooks/use-now";
import { formatClock } from "@/lib/format";

/** The "you have a workout open" card, shown on the dashboard and the Train page. */
export function ActiveSessionBanner({
  sessionId,
  dayName,
  startedAt,
  setCount,
}: {
  sessionId: string;
  dayName: string;
  startedAt: string;
  setCount: number;
}) {
  const now = useNow();
  const elapsed = now === null ? "–:––" : formatClock((now - new Date(startedAt).getTime()) / 1000);

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-5 rounded-xl border border-primary/40 p-5 md:p-6"
      style={{ background: "var(--gradient-accent), var(--card)" }}
    >
      <div>
        <div className="flex items-center gap-2 text-xs font-medium text-positive">
          <span className="size-1.5 rounded-full bg-positive" aria-hidden /> Workout in progress
        </div>
        <h2 className="tight-display mt-2 text-2xl font-light">{dayName}</h2>
        <p className="tnum mt-1 text-sm text-muted-foreground">
          {elapsed} elapsed · {setCount} {setCount === 1 ? "set" : "sets"} logged
        </p>
      </div>
      <LinkButton href={`/track/session/${sessionId}`} size="lg">
        Resume <ArrowRight aria-hidden />
      </LinkButton>
    </div>
  );
}

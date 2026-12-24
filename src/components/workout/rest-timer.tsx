"use client";

import { Timer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { formatClock } from "@/lib/format";

export interface Rest {
  endsAt: number;
  seconds: number;
  label: string;
}

/** Counts down after each logged set. Stays on "Go" when time is up until the next set or a dismissal. */
export function RestTimer({ rest, onChange }: { rest: Rest; onChange: (rest: Rest | null) => void }) {
  const now = useNow() ?? rest.endsAt;
  const left = Math.max(0, Math.ceil((rest.endsAt - now) / 1000));
  const finished = left === 0;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:pl-64">
      <div
        role="timer"
        className="track-glow animate-rise pointer-events-auto relative mx-auto flex max-w-md items-center gap-3 overflow-hidden rounded-xl bg-popover px-4 py-3"
      >
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[var(--sh-lavender)] transition-transform duration-1000 ease-linear"
          style={{ transform: `scaleX(${Math.min(1, left / rest.seconds)})` }}
        />
        <Timer className="size-4 shrink-0 text-[var(--sh-lavender)]" aria-hidden />
        <div className="min-w-0 flex-1">
          <div className="tnum text-lg leading-tight font-medium">{finished ? "Go" : formatClock(left)}</div>
          <div className="truncate text-xs text-muted-foreground">
            {finished ? "Rest is over" : `Rest · ${rest.label}`}
          </div>
        </div>
        {!finished && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onChange({ ...rest, endsAt: rest.endsAt + 30_000, seconds: rest.seconds + 30 })}
          >
            +30s
          </Button>
        )}
        <Button variant="ghost" size="icon-sm" onClick={() => onChange(null)} aria-label="Dismiss rest timer">
          <X aria-hidden />
        </Button>
        <span className="sr-only" aria-live="polite">{finished ? "Rest is over" : ""}</span>
      </div>
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { fetchMoreSessions } from "@/app/(app)/insights/actions";
import { LocalDate } from "@/components/local-date";
import { Button } from "@/components/ui/button";
import { formatDuration, formatVolume, plural } from "@/lib/format";
import type { CompletedSession } from "@/lib/supabase/insights";

export function SessionList({ sessions, unit }: { sessions: CompletedSession[]; unit: string }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {sessions.map((s) => (
        <li key={s.id}>
          <Link
            href={`/insights/session/${s.id}`}
            className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/60 md:px-5"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{s.day_name}</div>
              <div className="tnum mt-0.5 text-xs text-muted-foreground">
                <LocalDate iso={s.completed_at} /> · {formatDuration(s.duration_minutes)} · {plural(s.set_count, "set")}
              </div>
            </div>
            <div className="tnum text-right text-sm">
              {formatVolume(s.total_volume)} <span className="text-xs text-muted-foreground">{unit}</span>
            </div>
            <ChevronRight
              className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
              aria-hidden
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

const PAGE_SIZE = 20;

export function SessionHistory({ initialSessions, unit }: { initialSessions: CompletedSession[]; unit: string }) {
  const [sessions, setSessions] = useState(initialSessions);
  const [hasMore, setHasMore] = useState(initialSessions.length === PAGE_SIZE);
  const [isPending, startTransition] = useTransition();

  function handleLoadMore() {
    startTransition(async () => {
      const more = await fetchMoreSessions(sessions.length);
      setSessions((prev) => [...prev, ...more]);
      setHasMore(more.length === PAGE_SIZE);
    });
  }

  return (
    <>
      <SessionList sessions={sessions} unit={unit} />
      {hasMore && (
        <Button variant="outline" className="mt-4 w-full" onClick={handleLoadMore} disabled={isPending}>
          {isPending ? "Loading…" : "Load more"}
        </Button>
      )}
    </>
  );
}

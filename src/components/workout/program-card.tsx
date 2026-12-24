import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { plural, SPLIT_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Database } from "@/types/database";

type Program = Database["public"]["Tables"]["workout_programs"]["Row"];

export function ActiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-positive/12 px-2.5 py-1 text-xs font-medium text-positive">
      <span className="size-1.5 rounded-full bg-positive" aria-hidden /> Active
    </span>
  );
}

export function ProgramCard({ program }: { program: Program }) {
  return (
    <Link
      href={`/program/${program.id}`}
      className={cn(
        "group flex items-center justify-between gap-4 rounded-xl border bg-card p-5 transition-colors",
        program.is_active ? "border-primary/40 hover:border-primary/70" : "border-border hover:border-input"
      )}
    >
      <div className="min-w-0">
        <h2 className="tight-display truncate text-lg font-normal">{program.name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {SPLIT_LABELS[program.split_type] ?? program.split_type} · {plural(program.days_per_week, "day")} a week
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {program.is_active && <ActiveBadge />}
        <ChevronRight className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden />
      </div>
    </Link>
  );
}

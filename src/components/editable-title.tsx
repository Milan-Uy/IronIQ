"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

/** A page title you rename in place. Enter or blur saves, Escape cancels. */
export function EditableTitle({
  value,
  label,
  onSave,
}: {
  value: string;
  label: string;
  onSave: (name: string) => Promise<{ error?: string }>;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  async function save() {
    const name = draft?.trim();
    setDraft(null);
    if (!name || name === value) return;
    setSaving(name);
    const result = await onSave(name);
    if (result.error) toast.error(result.error);
    else toast.success("Renamed");
    setSaving(null);
  }

  if (draft !== null) {
    return (
      <Input
        autoFocus
        aria-label={label}
        value={draft}
        maxLength={100}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setDraft(null);
        }}
        className="h-10 max-w-md text-xl md:text-xl"
      />
    );
  }
  return (
    <span className="flex items-center gap-2">
      <span className="min-w-0 break-words">{saving ?? value}</span>
      <button
        type="button"
        aria-label={label}
        onClick={() => setDraft(value)}
        className="shrink-0 rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Pencil className="size-4" aria-hidden />
      </button>
    </span>
  );
}

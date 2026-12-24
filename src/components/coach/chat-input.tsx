"use client";

import { ArrowUp, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ChatInput({
  value,
  onChange,
  onSubmit,
  onStop,
  busy,
  awaitingApproval,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  busy: boolean;
  awaitingApproval: boolean;
}) {
  return (
    <div className="shrink-0 px-4 pt-2 pb-4 md:px-8 md:pb-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-input bg-card p-2 transition-colors focus-within:border-ring"
      >
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            // isComposing: Enter confirms a word in Japanese, Chinese and Korean keyboards.
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              onSubmit();
            }
          }}
          aria-label="Message the coach"
          placeholder={awaitingApproval ? "Approve or decline above" : "Ask about your training"}
          rows={1}
          maxLength={8000}
          className="max-h-40 min-h-10 flex-1 resize-none border-0 bg-transparent py-2 shadow-none focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent"
        />
        {busy ? (
          <Button type="button" size="icon" variant="secondary" className="rounded-xl" onClick={onStop} aria-label="Stop">
            <Square className="size-3.5 fill-current" aria-hidden />
          </Button>
        ) : (
          <Button
            type="submit"
            size="icon"
            className="rounded-xl"
            disabled={!value.trim() || awaitingApproval}
            aria-label="Send"
          >
            <ArrowUp aria-hidden />
          </Button>
        )}
      </form>
    </div>
  );
}

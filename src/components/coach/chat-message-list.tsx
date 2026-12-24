"use client";

import { useEffect, useRef } from "react";
import type { ChatStatus, UIMessage } from "ai";
import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { ChatMessage } from "./chat-message";
import { TypingIndicator } from "./typing-indicator";

const PROMPTS = [
  "How has my training volume changed lately?",
  "Build me a 4-day strength program",
  "What can I do instead of barbell bench press?",
  "How did my last workout go?",
];

export function ChatMessageList({
  messages,
  status,
  error,
  onPrompt,
  onRetry,
  onRespond,
}: {
  messages: UIMessage[];
  status: ChatStatus;
  error?: Error;
  onPrompt: (text: string) => void;
  onRetry: () => void;
  onRespond: (approvalId: string, approved: boolean) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  // Follow the reply, unless the reader has scrolled up to re-read something.
  const pinned = useRef(true);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, [messages, status, error]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8">
        <LogoMark className="size-11 rounded-xl" />
        <h2 className="tight-display mt-5 text-center text-2xl font-light md:text-3xl">What are we working on?</h2>
        <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
          The coach can see your program and your logged sets. It asks before it changes anything.
        </p>
        <div className="mt-8 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
          {PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onPrompt(prompt)}
              className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-left text-sm transition-colors hover:border-primary/50"
            >
              {prompt}
              <ArrowRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary-tint" aria-hidden />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      onScroll={(e) => {
        const el = e.currentTarget;
        pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }}
      className="flex-1 overflow-y-auto px-4 md:px-8"
    >
      <div className="mx-auto max-w-3xl space-y-6 py-6" aria-live="polite" aria-busy={status === "streaming"}>
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} onRespond={onRespond} />
        ))}
        {status === "submitted" && <TypingIndicator />}
        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
            {friendlyError(error)}
            <Button size="sm" variant="outline" onClick={onRetry}>
              Try again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function friendlyError(error: Error): string {
  // Our API replies in plain sentences. Anything else is a network or framework error.
  return /[.]$/.test(error.message) && error.message.length < 120
    ? error.message
    : "The coach couldn't answer just now. Try again in a moment.";
}

"use client";

import { useState, useTransition } from "react";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  isToolOrDynamicToolUIPart,
  lastAssistantMessageIsCompleteWithApprovalResponses,
  type UIMessage,
} from "ai";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { ChatInput } from "@/components/coach/chat-input";
import { ChatMessageList } from "@/components/coach/chat-message-list";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { clearHistory } from "./actions";

export function CoachClient({
  initialMessages,
  initialInput,
}: {
  initialMessages: UIMessage[];
  initialInput: string;
}) {
  const { messages, sendMessage, status, stop, regenerate, setMessages, error, clearError, addToolApprovalResponse } =
    useChat({
      messages: initialMessages,
      transport: new DefaultChatTransport({ api: "/api/chat" }),
      // Approve / Decline only takes effect once it is sent back to the server.
      sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
    });

  const [input, setInput] = useState(initialInput);
  const [confirming, setConfirming] = useState(false);
  const [isClearing, startClearing] = useTransition();
  const busy = status === "streaming" || status === "submitted";
  const awaitingApproval =
    !busy &&
    !!messages.at(-1)?.parts.some((p) => isToolOrDynamicToolUIPart(p) && p.state === "approval-requested");

  function send(text: string) {
    if (!text.trim() || busy || awaitingApproval) return;
    clearError();
    void sendMessage({ text: text.trim() });
    setInput("");
  }

  function handleClear() {
    startClearing(async () => {
      const result = await clearHistory();
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      clearError();
      setMessages([]);
    });
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem-5rem)] flex-col md:h-dvh">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4 md:h-16 md:px-8">
        <h1 className="text-base font-medium">Coach</h1>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setConfirming(true)} disabled={busy || isClearing}>
            <RotateCcw aria-hidden /> New chat
          </Button>
        )}
      </header>
      <ChatMessageList
        messages={messages}
        status={status}
        error={error}
        onPrompt={send}
        onRetry={() => void regenerate()}
        onRespond={(id, approved) => void addToolApprovalResponse({ id, approved })}
      />
      <ChatInput
        value={input}
        onChange={setInput}
        onSubmit={() => send(input)}
        onStop={() => void stop()}
        busy={busy}
        awaitingApproval={awaitingApproval}
      />
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Start a new chat?"
        description="This deletes the current conversation. Changes the coach made to your programs stay."
        confirmLabel="Delete and start new"
        onConfirm={handleClear}
      />
    </div>
  );
}

"use client";

import type { UIMessage as Message } from "ai";
import { Button } from "@/components/ui/button";
import { ToolResultCard } from "./tool-result-card";

function renderText(text: string) {
  return text.split("\n").map((line, i) => {
    if (line.startsWith("- ") || line.startsWith("* ")) {
      return (
        <li key={i} className="ml-4 list-disc">
          {line.slice(2)}
        </li>
      );
    }
    if (line.startsWith("# ")) return <h3 key={i} className="font-semibold">{line.slice(2)}</h3>;
    if (line.startsWith("## ")) return <h4 key={i} className="font-medium">{line.slice(3)}</h4>;
    if (line === "") return <div key={i} className="h-2" />;
    return <p key={i}>{line}</p>;
  });
}

export function ChatMessage({
  message,
  onApprove,
  onDeny,
}: {
  message: Message;
  onApprove?: (approvalId: string) => void;
  onDeny?: (approvalId: string) => void;
}) {
  const isUser = message.role === "user";

  const textContent = message.parts
    .filter((p) => p.type === "text")
    .map((p) => (p as { type: "text"; text: string }).text)
    .join("");

  const toolParts = message.parts.filter(
    (p) => p.type === "dynamic-tool"
  ) as Array<{
    type: "dynamic-tool";
    toolName: string;
    state: string;
    output?: unknown;
  }>;

  const approvalParts = message.parts.filter(
    (p) => p.type === "tool-approval-request"
  ) as unknown as Array<{
    type: "tool-approval-request";
    approvalId: string;
    toolCall: { toolName: string; input: unknown };
  }>;

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} px-4 py-1.5`}>
      <div
        className={`max-w-[85%] rounded-lg px-4 py-3 text-sm font-[400] shadow-[var(--shadow-stripe-standard)] ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "border border-border/60 bg-card text-foreground"
        }`}
      >
        {isUser ? (
          <p>{textContent}</p>
        ) : (
          <div className="space-y-1">
            {textContent && <div>{renderText(textContent)}</div>}
            {toolParts
              .filter((p) => p.state === "output-available")
              .map((p, i) => (
                <ToolResultCard
                  key={i}
                  toolName={p.toolName}
                  result={p.output as Record<string, unknown>}
                />
              ))}
            {approvalParts.map((p) => (
              <div
                key={p.approvalId}
                className="mt-2 rounded-lg border border-border/60 bg-muted/40 p-3"
              >
                <p className="mb-2 text-xs font-medium">
                  Approve <span className="text-primary">{p.toolCall.toolName.replace(/_/g, " ")}</span>?
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => onApprove?.(p.approvalId)}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => onDeny?.(p.approvalId)}
                  >
                    Deny
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

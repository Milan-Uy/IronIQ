"use client";

import { getToolOrDynamicToolName, isToolOrDynamicToolUIPart, type UIMessage } from "ai";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ToolCard } from "./tool-card";

export function ChatMessage({
  message,
  onRespond,
}: {
  message: UIMessage;
  onRespond: (approvalId: string, approved: boolean) => void;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap text-primary-foreground">
          {message.parts.map((p) => (p.type === "text" ? p.text : "")).join("")}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {message.parts.map((part, i) => {
        if (part.type === "text" && part.text) return <CoachText key={i} text={part.text} />;
        if (isToolOrDynamicToolUIPart(part)) {
          return (
            <ToolCard key={part.toolCallId} name={getToolOrDynamicToolName(part)} part={part} onRespond={onRespond} />
          );
        }
        return null;
      })}
    </div>
  );
}

function CoachText({ text }: { text: string }) {
  return (
    <div className="space-y-3 text-[15px] leading-relaxed break-words [&_a]:text-primary-tint [&_a]:underline [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_h1]:text-base [&_h1]:font-medium [&_h2]:text-base [&_h2]:font-medium [&_h3]:text-[15px] [&_h3]:font-medium [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_table]:w-full [&_table]:text-sm [&_td]:border-t [&_td]:py-1.5 [&_td]:pr-3 [&_th]:py-1.5 [&_th]:pr-3 [&_th]:text-left [&_th]:font-medium [&_ul]:list-disc [&_ul]:pl-5">
      <Markdown remarkPlugins={[remarkGfm]}>{text}</Markdown>
    </div>
  );
}

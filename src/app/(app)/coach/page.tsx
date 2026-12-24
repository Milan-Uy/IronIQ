import type { Metadata } from "next";
import type { UIMessage } from "ai";
import { getChatHistory } from "@/lib/supabase/chat";
import { getUser } from "@/lib/supabase/server";
import { CoachClient } from "./coach-client";

export const metadata: Metadata = { title: "Coach" };

export default async function CoachPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const [user, { q }] = await Promise.all([getUser(), searchParams]);
  if (!user) return null;

  const history = await getChatHistory(user.id, 50).catch(() => []);
  const messages: UIMessage[] = history.map((msg) => {
    const tools = (msg.structured_data ?? []) as Array<{ toolName: string; input: unknown; output: unknown }>;
    return {
      id: msg.id,
      role: msg.role,
      parts: [
        ...tools.map((t, i) => ({
          type: "dynamic-tool" as const,
          toolName: t.toolName,
          toolCallId: `${msg.id}-tool-${i}`,
          state: "output-available" as const,
          input: t.input,
          output: t.output,
        })),
        ...(msg.content ? [{ type: "text" as const, text: msg.content }] : []),
      ],
    };
  });

  return <CoachClient initialMessages={messages} initialInput={typeof q === "string" ? q.slice(0, 500) : ""} />;
}

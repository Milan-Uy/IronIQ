import { streamText, convertToModelMessages } from "ai";
import type { UIMessage } from "ai";
import { createClient } from "@/lib/supabase/server";
import { getModel } from "@/lib/ai/provider";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import { buildUserContext } from "@/lib/ai/context";
import { buildTools } from "@/lib/ai/tools";
import { saveChatMessage } from "@/lib/supabase/chat";
import { checkRateLimit } from "@/lib/rate-limit";
import { retrieveKnowledge } from "@/lib/ai/retrieval";
import { logger, errFields } from "@/lib/log";

export const maxDuration = 30;

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!checkRateLimit(user.id)) {
    return new Response("Too Many Requests", { status: 429 });
  }

  const body = await req.json();
  const uiMessages: UIMessage[] = body.messages ?? [];

  // Save the last user message
  const lastUserMessage = [...uiMessages].reverse().find((m) => m.role === "user");
  const lastUserText = lastUserMessage
    ? lastUserMessage.parts
        .filter((p) => p.type === "text")
        .map((p) => (p as { type: "text"; text: string }).text)
        .join("")
    : "";
  const MAX_USER_CHARS = 8000;
  if (lastUserText.length > MAX_USER_CHARS) {
    return new Response("Message too long", { status: 413 });
  }

  if (lastUserText) {
    await saveChatMessage(user.id, "user", lastUserText).catch((e) =>
      logger.error("chat.save_user_failed", { userId: user.id, ...errFields(e) })
    );
  }

  const [context, knowledge] = await Promise.all([
    buildUserContext(user.id),
    retrieveKnowledge(lastUserText),
  ]);
  const systemPrompt = buildSystemPrompt(context, knowledge);
  const tools = buildTools(user.id);
  // Keep only the last 10 messages to limit token usage
  const recentMessages = uiMessages.slice(-10);
  const modelMessages = await convertToModelMessages(recentMessages);

  const result = streamText({
    model: getModel(),
    system: systemPrompt,
    messages: modelMessages,
    tools,
    onFinish: async ({ text, dynamicToolResults }) => {
      if (!text && !dynamicToolResults?.length) return;
      const structured = dynamicToolResults?.length
        ? dynamicToolResults.map((r) => ({ toolName: r.toolName, input: r.input, output: r.output }))
        : undefined;
      await saveChatMessage(user.id, "assistant", text ?? "", structured).catch((e) =>
        logger.error("chat.save_assistant_failed", { userId: user.id, ...errFields(e) })
      );
    },
  });

  return result.toUIMessageStreamResponse();
}

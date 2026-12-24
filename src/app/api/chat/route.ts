import { consumeStream, convertToModelMessages, getToolOrDynamicToolName, isToolOrDynamicToolUIPart, stepCountIs, streamText } from "ai";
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

export const maxDuration = 60;

const MAX_USER_CHARS = 8000;

function messageText(message: UIMessage | undefined): string {
  return (message?.parts ?? [])
    .filter((p) => p.type === "text")
    .map((p) => p.text)
    .join("");
}

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return new Response("Your session ended. Sign in again to keep chatting.", { status: 401 });
  }

  if (!checkRateLimit(user.id)) {
    return new Response("That's a lot of questions at once. Give it a minute, then try again.", { status: 429 });
  }

  const body = await req.json();
  const uiMessages: UIMessage[] = body.messages ?? [];

  const lastUserText = messageText(uiMessages.findLast((m) => m.role === "user"));
  if (lastUserText.length > MAX_USER_CHARS) {
    return new Response("That message is too long. Try splitting it up.", { status: 413 });
  }

  // An approval re-sends the conversation with the assistant's message last, and a retry
  // re-sends a question that is already stored: only a new question gets saved.
  const isNewQuestion = uiMessages.at(-1)?.role === "user" && body.trigger !== "regenerate-message";
  if (isNewQuestion && lastUserText) {
    await saveChatMessage(user.id, "user", lastUserText).catch((e) =>
      logger.error("chat.save_user_failed", { userId: user.id, ...errFields(e) })
    );
  }

  const [context, knowledge] = await Promise.all([
    buildUserContext(user.id),
    retrieveKnowledge(lastUserText),
  ]);

  const result = streamText({
    model: getModel(),
    system: buildSystemPrompt(context, knowledge),
    // Keep only the last 10 messages to limit token usage
    messages: await convertToModelMessages(uiMessages.slice(-10)),
    tools: buildTools(user.id),
    // Lets the coach comment on a tool's result instead of going quiet after it.
    stopWhen: stepCountIs(4),
  });

  return result.toUIMessageStreamResponse({
    originalMessages: uiMessages,
    // Finish and save the reply even if the visitor navigates away mid-answer.
    consumeSseStream: consumeStream,
    onError: (e) => {
      logger.error("chat.stream_failed", { userId: user.id, ...errFields(e) });
      return "The coach couldn't answer just now. Try again in a moment.";
    },
    onFinish: async ({ responseMessage }) => {
      const toolParts = responseMessage.parts.filter(isToolOrDynamicToolUIPart);
      // Still waiting on Approve / Decline: the follow-up request saves the whole message.
      if (toolParts.some((p) => p.state === "approval-requested")) return;

      const text = responseMessage.parts
        .filter((p) => p.type === "text")
        .map((p) => p.text)
        .join("\n\n");
      const results = toolParts
        .filter((p) => p.state === "output-available")
        .map((p) => ({ toolName: getToolOrDynamicToolName(p), input: p.input, output: p.output }));
      if (!text && results.length === 0) return;

      await saveChatMessage(user.id, "assistant", text, results.length > 0 ? results : undefined).catch((e) =>
        logger.error("chat.save_assistant_failed", { userId: user.id, ...errFields(e) })
      );
    },
  });
}

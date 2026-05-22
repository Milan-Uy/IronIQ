"use server";

import { createClient } from "@/lib/supabase/server";
import { clearChatHistory } from "@/lib/supabase/chat";
import { logger, errFields } from "@/lib/log";

export async function clearHistory() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };
  try {
    await clearChatHistory(user.id);
    return {};
  } catch (e) {
    logger.error("coach.clear_history_failed", { userId: user.id, ...errFields(e) });
    return { error: "Failed to clear history" };
  }
}

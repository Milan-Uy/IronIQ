"use server";

import { createClient } from "@/lib/supabase/server";
import { getUserPrograms } from "@/lib/supabase/programs";
import { seedDemoAccount } from "@/lib/demo/seed";
import { errFields, logger } from "@/lib/log";

/**
 * Seeds the calling guest's account with sample training data. Each visitor gets their own
 * anonymous account, so demos can't disturb each other. Refuses real accounts and never
 * runs twice for the same guest.
 */
export async function seedDemo(): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.is_anonymous) return { error: "Demo data is only for guest accounts" };

  try {
    if ((await getUserPrograms(user.id)).length === 0) await seedDemoAccount(supabase, user.id);
    return {};
  } catch (e) {
    logger.error("demo.seed_failed", { userId: user.id, ...errFields(e) });
    return { error: "Couldn't load the sample data" };
  }
}

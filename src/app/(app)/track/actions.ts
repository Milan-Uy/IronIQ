"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import * as sessions from "@/lib/supabase/sessions";
import { logSetSchema, updateSessionNotesSchema } from "@/lib/validation/actions";

async function getCurrentUserId(): Promise<string> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return user.id;
}

export async function startSession(dayId: string) {
  const userId = await getCurrentUserId();
  let sessionId: string;
  try {
    // One workout at a time: starting another resumes the open one.
    const open = await sessions.getActiveSession(userId);
    sessionId = open?.id ?? (await sessions.createSession(userId, dayId));
  } catch {
    return { error: "Couldn't start the workout. Try again." };
  }
  redirect(`/track/session/${sessionId}`);
}

export async function logSet(
  sessionId: string,
  exerciseName: string,
  setNumber: number,
  weight: number,
  reps: number,
  rpe?: number | null
) {
  const parsed = logSetSchema.safeParse({ exerciseName, setNumber, weight, reps, rpe });
  if (!parsed.success) return { error: "Invalid input" };

  try {
    await sessions.upsertSet(sessionId, parsed.data.exerciseName, parsed.data.setNumber, parsed.data.weight, parsed.data.reps, parsed.data.rpe);
    revalidatePath(`/track/session/${sessionId}`);
    return {};
  } catch {
    return { error: "Failed to save set" };
  }
}

export async function deleteSet(sessionId: string, exerciseName: string, setNumber: number) {
  try {
    await sessions.deleteSet(sessionId, exerciseName, setNumber);
    revalidatePath(`/track/session/${sessionId}`);
    return {};
  } catch {
    return { error: "Failed to delete set" };
  }
}

export async function removeSessionExercise(
  sessionId: string,
  exerciseName: string
) {
  try {
    await sessions.deleteExerciseSets(sessionId, exerciseName);
    revalidatePath(`/track/session/${sessionId}`);
    return {};
  } catch {
    return { error: "Failed to remove exercise" };
  }
}

export async function updateSessionNotes(sessionId: string, notes: string) {
  const parsed = updateSessionNotesSchema.safeParse({ notes });
  if (!parsed.success) return { error: "Invalid input" };

  try {
    await sessions.updateSessionNotes(sessionId, parsed.data.notes);
    return {};
  } catch {
    return { error: "Failed to save notes" };
  }
}

export async function finishSession(sessionId: string) {
  try {
    await sessions.completeSession(sessionId);
  } catch {
    return { error: "Failed to finish session" };
  }
  revalidatePath("/", "layout");
  redirect(`/insights/session/${sessionId}?finished=1`);
}

export async function discardSession(sessionId: string) {
  try {
    await sessions.deleteSession(sessionId);
  } catch {
    return { error: "Couldn't discard the workout" };
  }
  revalidatePath("/", "layout");
  redirect("/track");
}

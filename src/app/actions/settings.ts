"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { generateJoinCode } from "@/lib/join-code";
import { GENERIC_ERROR, logServerError } from "@/lib/errors";
import { circleNameSchema, uuidSchema } from "@/lib/validations";

export type SettingsFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  joinCode?: string;
  ok?: boolean;
};

export async function renameCircleAction(
  _prev: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  const { supabase } = await requireUser();
  const circleId = uuidSchema.safeParse(formData.get("circleId"));
  const name = circleNameSchema.safeParse(formData.get("name"));

  if (!circleId.success) {
    return { error: GENERIC_ERROR };
  }
  if (!name.success) {
    return { fieldErrors: { name: name.error.issues[0]?.message } };
  }

  const { error } = await supabase
    .from("circles")
    .update({ name: name.data })
    .eq("id", circleId.data);

  if (error) {
    logServerError("renameCircle", error);
    return { error: GENERIC_ERROR };
  }

  revalidatePath("/app");
  revalidatePath("/app/settings");
  return { ok: true };
}

export async function regenerateJoinCodeAction(
  _prev: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  const { supabase, user } = await requireUser();
  const circleId = uuidSchema.safeParse(formData.get("circleId"));
  if (!circleId.success) {
    return { error: GENERIC_ERROR };
  }

  const { data: membership } = await supabase
    .from("circle_members")
    .select("role")
    .eq("circle_id", circleId.data)
    .eq("user_id", user.id)
    .maybeSingle();

  if (membership?.role !== "owner") {
    return { error: "Only the circle owner can make a new join code." };
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const joinCode = generateJoinCode();
    const { error } = await supabase
      .from("circles")
      .update({ join_code: joinCode })
      .eq("id", circleId.data);

    if (!error) {
      revalidatePath("/app");
      revalidatePath("/app/settings");
      return { joinCode };
    }

    if (error.code !== "23505") {
      logServerError("regenerateJoinCode", error);
      return { error: GENERIC_ERROR };
    }
  }

  return { error: "Could not create a unique join code. Please try again." };
}

export async function leaveCircleAction(formData: FormData) {
  const { supabase, user } = await requireUser();
  const circleId = uuidSchema.safeParse(formData.get("circleId"));
  if (!circleId.success) {
    redirect("/app");
  }

  const { data: membership } = await supabase
    .from("circle_members")
    .select("role")
    .eq("circle_id", circleId.data)
    .eq("user_id", user.id)
    .maybeSingle();

  if (membership?.role === "owner") {
    const { data: nextOwner } = await supabase
      .from("circle_members")
      .select("user_id")
      .eq("circle_id", circleId.data)
      .neq("user_id", user.id)
      .order("joined_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (nextOwner) {
      await supabase
        .from("circle_members")
        .update({ role: "owner" })
        .eq("circle_id", circleId.data)
        .eq("user_id", nextOwner.user_id);
    }
  }

  const { error } = await supabase
    .from("circle_members")
    .delete()
    .eq("circle_id", circleId.data)
    .eq("user_id", user.id);

  if (error) {
    logServerError("leaveCircle", error);
    redirect("/app/settings");
  }

  revalidatePath("/app");
  const { data: remaining } = await supabase
    .from("circle_members")
    .select("circle_id")
    .eq("user_id", user.id)
    .limit(1);

  redirect(remaining && remaining.length > 0 ? "/app" : "/onboarding");
}

export async function removeMemberAction(formData: FormData) {
  const { supabase, user } = await requireUser();
  const circleId = uuidSchema.safeParse(formData.get("circleId"));
  const memberId = uuidSchema.safeParse(formData.get("memberId"));

  if (!circleId.success || !memberId.success || memberId.data === user.id) {
    return;
  }

  const { data: membership } = await supabase
    .from("circle_members")
    .select("role")
    .eq("circle_id", circleId.data)
    .eq("user_id", user.id)
    .maybeSingle();

  if (membership?.role !== "owner") {
    return;
  }

  const { error } = await supabase
    .from("circle_members")
    .delete()
    .eq("circle_id", circleId.data)
    .eq("user_id", memberId.data);

  if (error) {
    logServerError("removeMember", error);
  }

  revalidatePath("/app/settings");
}

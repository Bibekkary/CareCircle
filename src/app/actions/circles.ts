"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { generateJoinCode } from "@/lib/join-code";
import { consumeRateLimit } from "@/lib/rate-limit";
import { GENERIC_ERROR, logServerError } from "@/lib/errors";
import {
  circleNameSchema,
  joinCodeSchema,
  uuidSchema,
} from "@/lib/validations";

export type CircleFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  joinCode?: string;
  circleName?: string;
};

const CIRCLE_COOKIE = "carecircle_circle_id";
const FRESH_CODE_COOKIE = "carecircle_fresh_code";

async function setActiveCircle(circleId: string) {
  const store = await cookies();
  store.set(CIRCLE_COOKIE, circleId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function createCircleAction(
  _prev: CircleFormState,
  formData: FormData,
): Promise<CircleFormState> {
  const { supabase } = await requireUser();
  const parsed = circleNameSchema.safeParse(formData.get("name"));

  if (!parsed.success) {
    return { fieldErrors: { name: parsed.error.issues[0]?.message } };
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const joinCode = generateJoinCode();
    const { data, error } = await supabase.rpc("create_circle", {
      p_name: parsed.data,
      p_join_code: joinCode,
    });

    if (!error && data) {
      const circle = Array.isArray(data) ? data[0] : data;
      if (circle?.id) {
        await setActiveCircle(circle.id);
      }
      const store = await cookies();
      store.set(FRESH_CODE_COOKIE, `${parsed.data}::${joinCode}`, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 30,
      });
      revalidatePath("/onboarding");
      revalidatePath("/app");
      return { joinCode, circleName: parsed.data };
    }

    if (error?.code !== "23505") {
      logServerError("createCircle", error);
      return { error: GENERIC_ERROR };
    }
  }

  return { error: "Could not create a unique join code. Please try again." };
}

export async function joinCircleAction(
  _prev: CircleFormState,
  formData: FormData,
): Promise<CircleFormState> {
  const { supabase, user } = await requireUser();

  if (!consumeRateLimit(`join:${user.id}`, 10, 60_000)) {
    return { error: "Too many join attempts. Wait a minute and try again." };
  }

  const parsed = joinCodeSchema.safeParse(formData.get("code"));
  if (!parsed.success) {
    return {
      error: "That code did not work. Check it with your family and try again.",
    };
  }

  const { data, error } = await supabase.rpc("join_circle", {
    p_code: parsed.data,
  });

  if (error || !data) {
    logServerError("joinCircle", error);
    return {
      error: "That code did not work. Check it with your family and try again.",
    };
  }

  await setActiveCircle(String(data));
  revalidatePath("/app");
  redirect("/app");
}

export async function switchCircleAction(formData: FormData) {
  const { supabase, user } = await requireUser();
  const parsed = uuidSchema.safeParse(formData.get("circleId"));
  if (!parsed.success) {
    return;
  }

  const { data } = await supabase
    .from("circle_members")
    .select("circle_id")
    .eq("user_id", user.id)
    .eq("circle_id", parsed.data)
    .maybeSingle();

  if (data?.circle_id) {
    await setActiveCircle(data.circle_id);
  }

  revalidatePath("/app");
}

export async function continueToAppAction() {
  const store = await cookies();
  store.delete(FRESH_CODE_COOKIE);
  redirect("/app");
}

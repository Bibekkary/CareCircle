"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublicEnv } from "@/lib/env";
import { GENERIC_ERROR, logServerError } from "@/lib/errors";
import { getUserCircles } from "@/lib/circles";
import { signInSchema, signUpSchema } from "@/lib/validations";

export type AuthFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  message?: string;
};

function missingConfigState(): AuthFormState {
  return {
    error:
      "CareCircle is not connected to Supabase yet. Add the two public keys and try again.",
  };
}

async function redirectAfterAuth(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
) {
  const circles = await getUserCircles(supabase, userId);
  redirect(circles.length === 0 ? "/onboarding" : "/app");
}

export async function signUpAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!getSupabasePublicEnv()) {
    return missingConfigState();
  }

  const parsed = signUpSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
    },
  });

  if (error) {
    logServerError("signUp", error);
    return { error: "Could not create that account. Try a different email." };
  }

  if (!data.session || !data.user) {
    return {
      message: "Account created. Check your email to confirm it, then sign in.",
    };
  }

  await redirectAfterAuth(supabase, data.user.id);
  return {};
}

export async function signInAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!getSupabasePublicEnv()) {
    return missingConfigState();
  }

  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    logServerError("signIn", error);
    return { error: "Email or password is incorrect." };
  }

  try {
    await redirectAfterAuth(supabase, data.user.id);
  } catch (redirectError) {
    if (
      redirectError &&
      typeof redirectError === "object" &&
      "digest" in redirectError
    ) {
      throw redirectError;
    }
    logServerError("signInRedirect", redirectError);
    return { error: GENERIC_ERROR };
  }

  return {};
}

export async function signOutAction() {
  if (!getSupabasePublicEnv()) {
    redirect("/sign-in");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    logServerError("signOut", error);
  }
  redirect("/sign-in");
}

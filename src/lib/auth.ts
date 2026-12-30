import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublicEnv } from "@/lib/env";

export async function getOptionalUser() {
  if (!getSupabasePublicEnv()) {
    return { supabase: null, user: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { supabase, user };
}

export async function requireUser() {
  const { supabase, user } = await getOptionalUser();

  if (!supabase || !user) {
    redirect("/sign-in");
  }

  return { supabase, user };
}

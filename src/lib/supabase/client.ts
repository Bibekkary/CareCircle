import { createBrowserClient } from "@supabase/ssr";
import { requireSupabasePublicEnv } from "@/lib/env";

export function createClient() {
  const env = requireSupabasePublicEnv();
  return createBrowserClient(env.url, env.anonKey);
}

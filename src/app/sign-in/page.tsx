import { redirect } from "next/navigation";
import { MissingConfig } from "@/components/missing-config";
import { SignInForm } from "@/components/auth-form";
import { getOptionalUser } from "@/lib/auth";
import { getUserCircles } from "@/lib/circles";
import { getSupabasePublicEnv } from "@/lib/env";

export default async function SignInPage() {
  if (!getSupabasePublicEnv()) {
    return <MissingConfig />;
  }

  const { supabase, user } = await getOptionalUser();
  if (supabase && user) {
    const circles = await getUserCircles(supabase, user.id);
    redirect(circles.length === 0 ? "/onboarding" : "/app");
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-4 py-10">
      <p className="text-sm font-medium text-indigo-700">CareCircle</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-2 text-base leading-7 text-slate-600">
        Open your family care circle and pick up where you left off.
      </p>
      <SignInForm />
    </main>
  );
}

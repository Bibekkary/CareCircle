import Link from "next/link";
import { redirect } from "next/navigation";
import { MissingConfig } from "@/components/missing-config";
import { getOptionalUser } from "@/lib/auth";
import { getUserCircles } from "@/lib/circles";
import { getSupabasePublicEnv } from "@/lib/env";

export default async function Home() {
  if (!getSupabasePublicEnv()) {
    return <MissingConfig />;
  }

  const { supabase, user } = await getOptionalUser();
  if (supabase && user) {
    const circles = await getUserCircles(supabase, user.id);
    redirect(circles.length === 0 ? "/onboarding" : "/app");
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center px-4 py-12">
      <p className="text-sm font-medium text-indigo-700">CareCircle</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
        Shared care, kept in one calm place
      </h1>
      <p className="mt-4 text-base leading-7 text-slate-600">
        Coordinate tasks and contacts with your siblings while looking after a
        parent.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/sign-up"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 text-base font-medium text-white hover:bg-indigo-700"
        >
          Create an account
        </Link>
        <Link
          href="/sign-in"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-4 text-base font-medium text-slate-800 hover:bg-slate-50"
        >
          Sign in
        </Link>
      </div>
    </main>
  );
}

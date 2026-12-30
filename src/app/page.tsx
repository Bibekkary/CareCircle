import { MissingConfig } from "@/components/missing-config";
import { getSupabasePublicEnv } from "@/lib/env";

export default function Home() {
  if (!getSupabasePublicEnv()) {
    return <MissingConfig />;
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center px-4 py-12">
      <p className="text-sm font-medium text-indigo-700">CareCircle</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
        Shared care, kept in one calm place
      </h1>
      <p className="mt-4 text-base leading-7 text-slate-600">
        Coordinate tasks and contacts with your siblings while looking after a
        parent. Sign in to open your care circle.
      </p>
    </main>
  );
}

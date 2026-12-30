export function MissingConfig() {
  return (
    <main className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center px-4 py-12">
      <p className="text-sm font-medium text-indigo-700">CareCircle</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
        Setup needed
      </h1>
      <p className="mt-4 text-base leading-7 text-slate-600">
        This app needs two public Supabase settings before anyone can sign in.
        Copy{" "}
        <code className="rounded bg-slate-100 px-1.5 py-0.5">.env.example</code>{" "}
        to{" "}
        <code className="rounded bg-slate-100 px-1.5 py-0.5">.env.local</code>,
        then paste the project URL and anon key from the Supabase dashboard.
      </p>
    </main>
  );
}

import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signOutAction } from "@/app/actions/auth";
import { CircleSwitcher } from "@/components/circle-switcher";
import { ContactPanel } from "@/components/contact-panel";
import { TaskPanel } from "@/components/task-panel";
import { Button } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getUserCircles, pickActiveCircle } from "@/lib/circles";
import { sortTasks } from "@/lib/format";
import { logServerError } from "@/lib/errors";
import { filterTasks, parseTaskFilter } from "@/lib/task-filters";

type AppPageProps = {
  searchParams: Promise<{ tab?: string; filter?: string }>;
};

export default async function AppPage({ searchParams }: AppPageProps) {
  const { supabase, user } = await requireUser();
  const circles = await getUserCircles(supabase, user.id);

  if (circles.length === 0) {
    redirect("/onboarding");
  }

  const cookieStore = await cookies();
  const active = pickActiveCircle(
    circles,
    cookieStore.get("carecircle_circle_id")?.value,
  );

  if (!active) {
    redirect("/onboarding");
  }

  const params = await searchParams;
  const tab = params.tab === "contacts" ? "contacts" : "tasks";
  const filter = parseTaskFilter(params.filter);

  const [
    { data: memberRows, error: memberError },
    { data: taskRows, error: taskError },
    { data: contactRows, error: contactError },
  ] = await Promise.all([
    supabase
      .from("circle_members")
      .select("user_id")
      .eq("circle_id", active.id),
    supabase
      .from("tasks")
      .select(
        "id, title, notes, due_date, created_at, completed_at, assignee_id, completed_by",
      )
      .eq("circle_id", active.id),
    supabase
      .from("contacts")
      .select("id, name, role, phone, notes")
      .eq("circle_id", active.id)
      .order("created_at", { ascending: true }),
  ]);

  const memberIds = memberRows?.map((row) => row.user_id) ?? [];
  const { data: profileRows, error: profileError } = memberIds.length
    ? await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", memberIds)
    : { data: [], error: null };

  if (memberError || taskError || contactError || profileError) {
    logServerError(
      "loadApp",
      memberError ?? taskError ?? contactError ?? profileError,
    );
  }

  const profileNames = new Map(
    (profileRows ?? []).map((profile) => [profile.id, profile.display_name]),
  );

  const members = memberIds.map((id) => ({
    id,
    name: profileNames.get(id) ?? "Member",
  }));

  const names = profileNames;

  const sortedTasks = sortTasks(taskRows ?? []);
  const visibleTasks = filterTasks(sortedTasks, filter, user.id).map(
    (task) => ({
      id: task.id,
      title: task.title,
      notes: task.notes,
      due_date: task.due_date,
      completed_at: task.completed_at,
      assignee_id: task.assignee_id,
      assigneeName: task.assignee_id
        ? (names.get(task.assignee_id) ?? "Member")
        : "Unassigned",
      completedByName: task.completed_by
        ? (names.get(task.completed_by) ?? "Member")
        : null,
    }),
  );

  const emptyMessages = {
    open: "Add the first shared task, such as a clinic visit or a pharmacy run.",
    mine: "Nothing is assigned to you right now.",
    overdue: "No overdue tasks. That is a good sign.",
    done: "No completed tasks yet.",
  } as const;

  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-indigo-700">CareCircle</p>
          <h1 className="truncate text-2xl font-semibold tracking-tight">
            {active.name}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <CircleSwitcher circles={circles} activeId={active.id} />
          <Link
            href="/app/settings"
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-3 text-sm font-medium text-slate-800"
          >
            Settings
          </Link>
          <form action={signOutAction}>
            <Button type="submit" variant="secondary">
              Sign out
            </Button>
          </form>
        </div>
      </header>

      <nav className="mt-6 grid grid-cols-2 gap-2" aria-label="Circle sections">
        <Link
          href="/app?tab=tasks"
          className={`inline-flex min-h-11 items-center justify-center rounded-xl border text-base font-medium ${
            tab === "tasks"
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-slate-300 bg-white text-slate-800"
          }`}
          aria-current={tab === "tasks" ? "page" : undefined}
        >
          Tasks
        </Link>
        <Link
          href="/app?tab=contacts"
          className={`inline-flex min-h-11 items-center justify-center rounded-xl border text-base font-medium ${
            tab === "contacts"
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-slate-300 bg-white text-slate-800"
          }`}
          aria-current={tab === "contacts" ? "page" : undefined}
        >
          Contacts
        </Link>
      </nav>

      {tab === "tasks" ? (
        <nav
          className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
          aria-label="Task filters"
        >
          {(
            [
              ["open", "Open"],
              ["mine", "Mine"],
              ["overdue", "Overdue"],
              ["done", "Done"],
            ] as const
          ).map(([value, label]) => (
            <Link
              key={value}
              href={`/app?tab=tasks&filter=${value}`}
              className={`inline-flex min-h-11 items-center justify-center rounded-xl border text-sm font-medium ${
                filter === value
                  ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                  : "border-slate-300 bg-white text-slate-800"
              }`}
              aria-current={filter === value ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      ) : null}

      <main className="mt-4 pb-10">
        {tab === "tasks" ? (
          <TaskPanel
            circleId={active.id}
            members={members}
            tasks={visibleTasks}
            emptyMessage={emptyMessages[filter]}
          />
        ) : (
          <ContactPanel circleId={active.id} contacts={contactRows ?? []} />
        )}
      </main>
    </div>
  );
}

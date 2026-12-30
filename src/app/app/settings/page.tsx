import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { leaveCircleAction, removeMemberAction } from "@/app/actions/settings";
import { SettingsForms } from "@/components/settings-forms";
import { Button, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getUserCircles, pickActiveCircle } from "@/lib/circles";

export default async function SettingsPage() {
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

  const { data: memberRows } = await supabase
    .from("circle_members")
    .select("user_id, role")
    .eq("circle_id", active.id)
    .order("joined_at", { ascending: true });

  const memberIds = memberRows?.map((row) => row.user_id) ?? [];
  const { data: profileRows } = memberIds.length
    ? await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", memberIds)
    : { data: [] };

  const names = new Map(
    (profileRows ?? []).map((profile) => [profile.id, profile.display_name]),
  );
  const isOwner = active.role === "owner";

  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-4 py-6">
      <p className="text-sm font-medium text-indigo-700">CareCircle</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">
        Circle settings
      </h1>
      <p className="mt-2 text-base leading-7 text-slate-600">
        Update the circle name, share a join code, or manage who is in the
        family group.
      </p>
      <p className="mt-4">
        <Link
          href="/app?tab=tasks"
          className="inline-flex min-h-11 items-center font-medium text-indigo-700 underline"
        >
          Back to tasks
        </Link>
      </p>

      <div className="mt-4">
        <SettingsForms
          circleId={active.id}
          circleName={active.name}
          joinCode={active.join_code}
          isOwner={isOwner}
        />
      </div>

      <Card className="mt-4">
        <h2 className="text-lg font-semibold">Members</h2>
        <ul className="mt-3 space-y-3">
          {(memberRows ?? []).map((member) => (
            <li
              key={member.user_id}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <div>
                <p className="font-medium">
                  {names.get(member.user_id) ?? "Member"}
                  {member.user_id === user.id ? " (you)" : ""}
                </p>
                <p className="text-sm text-slate-600">
                  {member.role === "owner" ? "Owner" : "Member"}
                </p>
              </div>
              {isOwner && member.user_id !== user.id ? (
                <form action={removeMemberAction}>
                  <input type="hidden" name="circleId" value={active.id} />
                  <input type="hidden" name="memberId" value={member.user_id} />
                  <Button type="submit" variant="secondary">
                    Remove
                  </Button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>

      <form action={leaveCircleAction} className="mt-4">
        <input type="hidden" name="circleId" value={active.id} />
        <Button type="submit" variant="secondary" className="w-full">
          Leave this circle
        </Button>
      </form>
    </div>
  );
}

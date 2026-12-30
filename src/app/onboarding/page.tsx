import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signOutAction } from "@/app/actions/auth";
import { continueToAppAction } from "@/app/actions/circles";
import { CopyCodeButton } from "@/components/copy-code-button";
import { OnboardingForms } from "@/components/onboarding-forms";
import { Button, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getUserCircles } from "@/lib/circles";

export default async function OnboardingPage() {
  const { supabase, user } = await requireUser();
  const circles = await getUserCircles(supabase, user.id);
  const cookieStore = await cookies();
  const fresh = cookieStore.get("carecircle_fresh_code")?.value;
  const [freshName, freshCode] = fresh?.split("::") ?? [];

  if (circles.length > 0 && !freshCode) {
    redirect("/app");
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-lg flex-col px-4 py-8">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-indigo-700">CareCircle</p>
        <form action={signOutAction}>
          <Button type="submit" variant="secondary">
            Sign out
          </Button>
        </form>
      </div>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">
        Start a care circle
      </h1>
      <p className="mt-2 text-base leading-7 text-slate-600">
        Create a circle for your family, or join one with a 6-character code.
      </p>
      {freshCode ? (
        <Card className="mt-8 text-center">
          <p className="text-sm font-medium text-indigo-700">{freshName}</p>
          <h2 className="mt-2 text-xl font-semibold">Your join code</h2>
          <p
            className="mt-6 font-mono text-5xl font-semibold tracking-[0.3em] text-slate-900"
            aria-label={`Join code ${freshCode}`}
          >
            {freshCode}
          </p>
          <div className="mt-6">
            <CopyCodeButton code={freshCode} />
          </div>
          <form action={continueToAppAction} className="mt-6">
            <Button type="submit" variant="secondary" className="w-full">
              Continue to the circle
            </Button>
          </form>
        </Card>
      ) : (
        <OnboardingForms />
      )}
    </main>
  );
}

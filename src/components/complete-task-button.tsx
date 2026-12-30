"use client";

import { useFormStatus } from "react-dom";
import { completeTaskAction } from "@/app/actions/tasks";

function SubmitButton({ title }: { title: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-500 hover:border-indigo-500 hover:text-indigo-700 disabled:border-indigo-300 disabled:bg-indigo-50"
      aria-label={pending ? `Completing ${title}` : `Mark ${title} as complete`}
    >
      <span
        className={`h-4 w-4 rounded border border-current ${pending ? "bg-indigo-600" : ""}`}
      />
    </button>
  );
}

export function CompleteTaskButton({
  taskId,
  title,
}: {
  taskId: string;
  title: string;
}) {
  return (
    <form action={completeTaskAction}>
      <input type="hidden" name="taskId" value={taskId} />
      <SubmitButton title={title} />
    </form>
  );
}

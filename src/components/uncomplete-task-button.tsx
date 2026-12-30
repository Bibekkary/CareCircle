"use client";

import { useFormStatus } from "react-dom";
import { uncompleteTaskAction } from "@/app/actions/tasks";

function SubmitButton({ title }: { title: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-1 inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 px-2 text-xs font-semibold text-indigo-700 disabled:opacity-70"
      aria-label={pending ? `Reopening ${title}` : `Mark ${title} as not done`}
    >
      {pending ? "..." : "Done"}
    </button>
  );
}

export function UncompleteTaskButton({
  taskId,
  title,
}: {
  taskId: string;
  title: string;
}) {
  return (
    <form action={uncompleteTaskAction}>
      <input type="hidden" name="taskId" value={taskId} />
      <SubmitButton title={title} />
    </form>
  );
}

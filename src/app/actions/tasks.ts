"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { GENERIC_ERROR, logServerError } from "@/lib/errors";
import { taskInputSchema, uuidSchema } from "@/lib/validations";

export type TaskFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  ok?: boolean;
};

export async function createTaskAction(
  _prev: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const { supabase, user } = await requireUser();
  const circleId = uuidSchema.safeParse(formData.get("circleId"));
  const parsed = taskInputSchema.safeParse({
    title: formData.get("title"),
    notes: formData.get("notes") || undefined,
    assigneeId: formData.get("assigneeId") || undefined,
    dueDate: formData.get("dueDate") || undefined,
  });

  if (!circleId.success) {
    return { error: GENERIC_ERROR };
  }

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { fieldErrors };
  }

  if (parsed.data.assigneeId) {
    const { data: member } = await supabase
      .from("circle_members")
      .select("user_id")
      .eq("circle_id", circleId.data)
      .eq("user_id", parsed.data.assigneeId)
      .maybeSingle();

    if (!member) {
      return { fieldErrors: { assigneeId: "Choose someone in this circle." } };
    }
  }

  const { error } = await supabase.from("tasks").insert({
    circle_id: circleId.data,
    title: parsed.data.title,
    notes: parsed.data.notes ?? null,
    assignee_id: parsed.data.assigneeId ?? null,
    due_date: parsed.data.dueDate ?? null,
    created_by: user.id,
  });

  if (error) {
    logServerError("createTask", error);
    return { error: GENERIC_ERROR };
  }

  revalidatePath("/app");
  return { ok: true };
}

export async function completeTaskAction(formData: FormData) {
  const { supabase, user } = await requireUser();
  const taskId = uuidSchema.safeParse(formData.get("taskId"));
  if (!taskId.success) {
    return;
  }

  const { error } = await supabase
    .from("tasks")
    .update({
      completed_at: new Date().toISOString(),
      completed_by: user.id,
    })
    .eq("id", taskId.data)
    .is("completed_at", null);

  if (error) {
    logServerError("completeTask", error);
  }

  revalidatePath("/app");
}

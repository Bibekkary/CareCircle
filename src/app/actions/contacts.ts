"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { GENERIC_ERROR, logServerError } from "@/lib/errors";
import { contactInputSchema, uuidSchema } from "@/lib/validations";

export type ContactFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  ok?: boolean;
};

export async function createContactAction(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const { supabase, user } = await requireUser();
  const circleId = uuidSchema.safeParse(formData.get("circleId"));
  const parsed = contactInputSchema.safeParse({
    name: formData.get("name"),
    role: formData.get("role"),
    phone: formData.get("phone") || undefined,
    notes: formData.get("notes") || undefined,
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

  const { error } = await supabase.from("contacts").insert({
    circle_id: circleId.data,
    name: parsed.data.name,
    role: parsed.data.role,
    phone: parsed.data.phone ?? null,
    notes: parsed.data.notes ?? null,
    created_by: user.id,
  });

  if (error) {
    logServerError("createContact", error);
    return { error: GENERIC_ERROR };
  }

  revalidatePath("/app");
  return { ok: true };
}

import type { SupabaseClient } from "@supabase/supabase-js";

export type CircleSummary = {
  id: string;
  name: string;
  join_code: string;
  role: string;
};

export async function getUserCircles(
  supabase: SupabaseClient,
  userId: string,
): Promise<CircleSummary[]> {
  const { data, error } = await supabase
    .from("circle_members")
    .select("role, circles(id, name, join_code)")
    .eq("user_id", userId)
    .order("joined_at", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []).flatMap((row) => {
    const circle = Array.isArray(row.circles) ? row.circles[0] : row.circles;
    if (!circle) {
      return [];
    }

    return [
      {
        id: circle.id,
        name: circle.name,
        join_code: circle.join_code,
        role: row.role,
      },
    ];
  });
}

export function pickActiveCircle(
  circles: CircleSummary[],
  requestedId?: string | null,
) {
  if (circles.length === 0) {
    return null;
  }

  return circles.find((circle) => circle.id === requestedId) ?? circles[0]!;
}

import { describe, expect, it } from "vitest";
import { formatRelativeTime, sortTasks } from "@/lib/format";

describe("sortTasks", () => {
  it("puts incomplete tasks first, then due dates, then newest created", () => {
    const sorted = sortTasks([
      {
        id: "done",
        completed_at: "2026-12-02T00:00:00Z",
        due_date: "2026-12-01",
        created_at: "2026-12-01T00:00:00Z",
      },
      {
        id: "later",
        completed_at: null,
        due_date: "2026-12-20",
        created_at: "2026-12-03T00:00:00Z",
      },
      {
        id: "soon",
        completed_at: null,
        due_date: "2026-12-10",
        created_at: "2026-12-02T00:00:00Z",
      },
      {
        id: "undated",
        completed_at: null,
        due_date: null,
        created_at: "2026-12-04T00:00:00Z",
      },
    ]);

    expect(sorted.map((task) => task.id)).toEqual([
      "soon",
      "later",
      "undated",
      "done",
    ]);
  });
});

describe("formatRelativeTime", () => {
  it("describes a recent completion in minutes", () => {
    const now = new Date("2026-12-30T10:00:00Z");
    expect(formatRelativeTime("2026-12-30T09:50:00Z", now)).toMatch(/minute/);
  });
});

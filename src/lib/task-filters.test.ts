import { describe, expect, it } from "vitest";
import { filterTasks, isOverdue, parseTaskFilter } from "@/lib/task-filters";

const tasks = [
  {
    id: "open",
    completed_at: null,
    due_date: "2026-12-31",
    assignee_id: "user-a",
  },
  {
    id: "mine-overdue",
    completed_at: null,
    due_date: "2026-12-01",
    assignee_id: "user-a",
  },
  {
    id: "done",
    completed_at: "2026-12-20T00:00:00Z",
    due_date: "2026-12-01",
    assignee_id: "user-b",
  },
];

describe("parseTaskFilter", () => {
  it("defaults unknown values to open", () => {
    expect(parseTaskFilter("nope")).toBe("open");
    expect(parseTaskFilter("mine")).toBe("mine");
  });
});

describe("isOverdue", () => {
  it("flags incomplete tasks with a past due date", () => {
    expect(isOverdue("2026-12-01", null, "2026-12-30")).toBe(true);
    expect(isOverdue("2026-12-01", "2026-12-02T00:00:00Z", "2026-12-30")).toBe(
      false,
    );
  });
});

describe("filterTasks", () => {
  it("returns only the matching slice", () => {
    expect(
      filterTasks(tasks, "open", "user-a", "2026-12-30").map((t) => t.id),
    ).toEqual(["open", "mine-overdue"]);
    expect(
      filterTasks(tasks, "mine", "user-a", "2026-12-30").map((t) => t.id),
    ).toEqual(["open", "mine-overdue"]);
    expect(
      filterTasks(tasks, "overdue", "user-a", "2026-12-30").map((t) => t.id),
    ).toEqual(["mine-overdue"]);
    expect(
      filterTasks(tasks, "done", "user-a", "2026-12-30").map((t) => t.id),
    ).toEqual(["done"]);
  });
});

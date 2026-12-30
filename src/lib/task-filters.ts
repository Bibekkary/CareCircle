export const TASK_FILTERS = ["open", "mine", "overdue", "done"] as const;
export type TaskFilter = (typeof TASK_FILTERS)[number];

export function parseTaskFilter(value?: string | null): TaskFilter {
  return TASK_FILTERS.includes(value as TaskFilter)
    ? (value as TaskFilter)
    : "open";
}

export function isOverdue(
  dueDate: string | null,
  completedAt: string | null,
  today = new Date().toISOString().slice(0, 10),
) {
  return Boolean(dueDate && !completedAt && dueDate < today);
}

export function filterTasks<
  T extends {
    completed_at: string | null;
    due_date: string | null;
    assignee_id: string | null;
  },
>(tasks: T[], filter: TaskFilter, userId: string, today?: string) {
  return tasks.filter((task) => {
    if (filter === "done") {
      return Boolean(task.completed_at);
    }
    if (filter === "mine") {
      return !task.completed_at && task.assignee_id === userId;
    }
    if (filter === "overdue") {
      return isOverdue(task.due_date, task.completed_at, today);
    }
    return !task.completed_at;
  });
}

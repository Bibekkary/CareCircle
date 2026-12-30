export function formatDueDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatRelativeTime(value: string, now = new Date()) {
  const then = new Date(value).getTime();
  const deltaSeconds = Math.round((then - now.getTime()) / 1000);
  const abs = Math.abs(deltaSeconds);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (abs < 60) {
    return formatter.format(Math.round(deltaSeconds), "second");
  }
  if (abs < 3600) {
    return formatter.format(Math.round(deltaSeconds / 60), "minute");
  }
  if (abs < 86400) {
    return formatter.format(Math.round(deltaSeconds / 3600), "hour");
  }
  return formatter.format(Math.round(deltaSeconds / 86400), "day");
}

export function sortTasks<
  T extends {
    completed_at: string | null;
    due_date: string | null;
    created_at: string;
  },
>(tasks: T[]) {
  return [...tasks].sort((a, b) => {
    const aDone = a.completed_at ? 1 : 0;
    const bDone = b.completed_at ? 1 : 0;
    if (aDone !== bDone) {
      return aDone - bDone;
    }

    if (!a.completed_at && !b.completed_at) {
      if (a.due_date && b.due_date && a.due_date !== b.due_date) {
        return a.due_date.localeCompare(b.due_date);
      }
      if (a.due_date && !b.due_date) {
        return -1;
      }
      if (!a.due_date && b.due_date) {
        return 1;
      }
    }

    return b.created_at.localeCompare(a.created_at);
  });
}

"use client";

import { switchCircleAction } from "@/app/actions/circles";

export function CircleSwitcher({
  circles,
  activeId,
}: {
  circles: { id: string; name: string }[];
  activeId: string;
}) {
  if (circles.length < 2) {
    return null;
  }

  return (
    <form action={switchCircleAction}>
      <label htmlFor="circle-switcher" className="sr-only">
        Switch circle
      </label>
      <select
        id="circle-switcher"
        name="circleId"
        defaultValue={activeId}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="min-h-11 max-w-40 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800"
      >
        {circles.map((circle) => (
          <option key={circle.id} value={circle.id}>
            {circle.name}
          </option>
        ))}
      </select>
    </form>
  );
}

"use client";

import { useActionState, useEffect, useRef } from "react";
import { createTaskAction, type TaskFormState } from "@/app/actions/tasks";
import { CompleteTaskButton } from "@/components/complete-task-button";
import {
  Button,
  Card,
  FieldError,
  FormError,
  Label,
  Select,
  TextArea,
  TextInput,
} from "@/components/ui";
import { formatDueDate, formatRelativeTime } from "@/lib/format";

export type MemberOption = {
  id: string;
  name: string;
};

export type TaskItem = {
  id: string;
  title: string;
  notes: string | null;
  due_date: string | null;
  completed_at: string | null;
  assigneeName: string;
  completedByName: string | null;
};

const initialState: TaskFormState = {};

export function TaskPanel({
  circleId,
  members,
  tasks,
}: {
  circleId: string;
  members: MemberOption[];
  tasks: TaskItem[];
}) {
  const [state, action, pending] = useActionState(
    createTaskAction,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
    }
  }, [state.ok]);

  if (tasks.length === 0) {
    return (
      <div className="space-y-4">
        <Card>
          <h2 className="text-lg font-semibold">No tasks yet</h2>
          <p className="mt-2 text-base leading-7 text-slate-600">
            Add the first shared task, such as a clinic visit or a pharmacy run.
          </p>
          <Button
            type="button"
            className="mt-4"
            onClick={() => titleRef.current?.focus()}
          >
            Add the first task
          </Button>
        </Card>
        <TaskForm
          circleId={circleId}
          members={members}
          state={state}
          action={action}
          pending={pending}
          formRef={formRef}
          titleRef={titleRef}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {tasks.map((task) => (
          <li key={task.id}>
            <Card>
              <div className="flex items-start gap-3">
                {task.completed_at ? (
                  <span
                    className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-xs font-semibold text-indigo-700"
                    aria-hidden="true"
                  >
                    Done
                  </span>
                ) : (
                  <CompleteTaskButton taskId={task.id} title={task.title} />
                )}
                <div className="min-w-0 flex-1">
                  <h3
                    className={`text-base font-semibold ${task.completed_at ? "text-slate-500 line-through" : "text-slate-900"}`}
                  >
                    {task.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {task.assigneeName}
                    {task.due_date
                      ? ` · Due ${formatDueDate(task.due_date)}`
                      : ""}
                  </p>
                  {task.notes ? (
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {task.notes}
                    </p>
                  ) : null}
                  {task.completed_at && task.completedByName ? (
                    <p className="mt-2 text-sm text-indigo-800">
                      Completed by {task.completedByName} ·{" "}
                      {formatRelativeTime(task.completed_at)}
                    </p>
                  ) : null}
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <TaskForm
        circleId={circleId}
        members={members}
        state={state}
        action={action}
        pending={pending}
        formRef={formRef}
        titleRef={titleRef}
      />
    </div>
  );
}

function TaskForm({
  circleId,
  members,
  state,
  action,
  pending,
  formRef,
  titleRef,
}: {
  circleId: string;
  members: MemberOption[];
  state: TaskFormState;
  action: (formData: FormData) => void;
  pending: boolean;
  formRef: React.RefObject<HTMLFormElement | null>;
  titleRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <Card>
      <h2 className="text-lg font-semibold">Add task</h2>
      <form ref={formRef} action={action} className="mt-4 space-y-4" noValidate>
        <input type="hidden" name="circleId" value={circleId} />
        <FormError message={state.error} />
        <div>
          <Label htmlFor="task-title">Title</Label>
          <TextInput
            ref={titleRef}
            id="task-title"
            name="title"
            required
            maxLength={120}
            aria-invalid={Boolean(state.fieldErrors?.title)}
          />
          <FieldError
            id="task-title-error"
            message={state.fieldErrors?.title}
          />
        </div>
        <div>
          <Label htmlFor="task-notes">Notes (optional)</Label>
          <TextArea id="task-notes" name="notes" maxLength={500} />
          <FieldError
            id="task-notes-error"
            message={state.fieldErrors?.notes}
          />
        </div>
        <div>
          <Label htmlFor="task-assignee">Assignee</Label>
          <Select id="task-assignee" name="assigneeId" defaultValue="">
            <option value="">Unassigned</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="task-due">Due date (optional)</Label>
          <TextInput id="task-due" name="dueDate" type="date" />
          <FieldError
            id="task-due-error"
            message={state.fieldErrors?.dueDate}
          />
        </div>
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Adding task..." : "Add task"}
        </Button>
      </form>
    </Card>
  );
}

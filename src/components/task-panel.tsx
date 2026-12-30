"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  createTaskAction,
  deleteTaskAction,
  updateTaskAction,
  type TaskFormState,
} from "@/app/actions/tasks";
import { CompleteTaskButton } from "@/components/complete-task-button";
import { UncompleteTaskButton } from "@/components/uncomplete-task-button";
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
import { isOverdue } from "@/lib/task-filters";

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
  assignee_id: string | null;
  assigneeName: string;
  completedByName: string | null;
};

const initialState: TaskFormState = {};

export function TaskPanel({
  circleId,
  members,
  tasks,
  emptyMessage,
}: {
  circleId: string;
  members: MemberOption[];
  tasks: TaskItem[];
  emptyMessage: string;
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
          <h2 className="text-lg font-semibold">Nothing in this list</h2>
          <p className="mt-2 text-base leading-7 text-slate-600">
            {emptyMessage}
          </p>
          <Button
            type="button"
            className="mt-4"
            onClick={() => titleRef.current?.focus()}
          >
            Add a task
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
            <TaskCard circleId={circleId} members={members} task={task} />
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

function TaskCard({
  circleId,
  members,
  task,
}: {
  circleId: string;
  members: MemberOption[];
  task: TaskItem;
}) {
  const [editing, setEditing] = useState(false);
  const overdue = isOverdue(task.due_date, task.completed_at);

  return (
    <Card className={overdue ? "border-red-300" : ""}>
      <div className="flex items-start gap-3">
        {task.completed_at ? (
          <UncompleteTaskButton taskId={task.id} title={task.title} />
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
            {task.due_date ? ` · Due ${formatDueDate(task.due_date)}` : ""}
          </p>
          {overdue ? (
            <p className="mt-1 text-sm font-medium text-red-700">Overdue</p>
          ) : null}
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
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditing((value) => !value)}
            >
              {editing ? "Close" : "Edit"}
            </Button>
            <form action={deleteTaskAction}>
              <input type="hidden" name="taskId" value={task.id} />
              <Button type="submit" variant="secondary">
                Delete
              </Button>
            </form>
          </div>
          {editing ? (
            <EditTaskForm
              circleId={circleId}
              members={members}
              task={task}
              onSaved={() => setEditing(false)}
            />
          ) : null}
        </div>
      </div>
    </Card>
  );
}

function EditTaskForm({
  circleId,
  members,
  task,
  onSaved,
}: {
  circleId: string;
  members: MemberOption[];
  task: TaskItem;
  onSaved: () => void;
}) {
  const [state, action, pending] = useActionState(
    updateTaskAction,
    initialState,
  );

  useEffect(() => {
    if (state.ok) {
      onSaved();
    }
  }, [state.ok, onSaved]);

  return (
    <form action={action} className="mt-4 space-y-3" noValidate>
      <input type="hidden" name="circleId" value={circleId} />
      <input type="hidden" name="taskId" value={task.id} />
      <FormError message={state.error} />
      <div>
        <Label htmlFor={`edit-title-${task.id}`}>Title</Label>
        <TextInput
          id={`edit-title-${task.id}`}
          name="title"
          defaultValue={task.title}
          required
          maxLength={120}
        />
        <FieldError
          id={`edit-title-error-${task.id}`}
          message={state.fieldErrors?.title}
        />
      </div>
      <div>
        <Label htmlFor={`edit-notes-${task.id}`}>Notes (optional)</Label>
        <TextArea
          id={`edit-notes-${task.id}`}
          name="notes"
          defaultValue={task.notes ?? ""}
          maxLength={500}
        />
      </div>
      <div>
        <Label htmlFor={`edit-assignee-${task.id}`}>Assignee</Label>
        <Select
          id={`edit-assignee-${task.id}`}
          name="assigneeId"
          defaultValue={task.assignee_id ?? ""}
        >
          <option value="">Unassigned</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor={`edit-due-${task.id}`}>Due date (optional)</Label>
        <TextInput
          id={`edit-due-${task.id}`}
          name="dueDate"
          type="date"
          defaultValue={task.due_date ?? ""}
        />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Saving..." : "Save changes"}
      </Button>
    </form>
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

"use client";

import { useActionState } from "react";
import {
  createCircleAction,
  joinCircleAction,
  type CircleFormState,
} from "@/app/actions/circles";
import {
  Button,
  Card,
  FieldError,
  FormError,
  Label,
  TextInput,
} from "@/components/ui";

const initialState: CircleFormState = {};

export function OnboardingForms() {
  const [createState, createAction, createPending] = useActionState(
    createCircleAction,
    initialState,
  );
  const [joinState, joinAction, joinPending] = useActionState(
    joinCircleAction,
    initialState,
  );

  return (
    <div className="mt-8 space-y-4">
      <Card>
        <h2 className="text-lg font-semibold">Create a circle</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Name it after the parent or the family, then share the code.
        </p>
        <form action={createAction} className="mt-4 space-y-4" noValidate>
          <FormError message={createState.error} />
          <div>
            <Label htmlFor="circle-name">Circle name</Label>
            <TextInput
              id="circle-name"
              name="name"
              required
              maxLength={80}
              placeholder="Amma's care"
              aria-invalid={Boolean(createState.fieldErrors?.name)}
            />
            <FieldError
              id="circle-name-error"
              message={createState.fieldErrors?.name}
            />
          </div>
          <Button type="submit" className="w-full" disabled={createPending}>
            {createPending ? "Creating circle..." : "Create a circle"}
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">Join a circle</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Enter the 6-character code a sibling sent you.
        </p>
        <form action={joinAction} className="mt-4 space-y-4" noValidate>
          <FormError message={joinState.error} />
          <div>
            <Label htmlFor="join-code">Join code</Label>
            <TextInput
              id="join-code"
              name="code"
              required
              maxLength={12}
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              className="font-mono uppercase tracking-[0.2em]"
            />
          </div>
          <Button
            type="submit"
            variant="secondary"
            className="w-full"
            disabled={joinPending}
          >
            {joinPending ? "Joining..." : "Join a circle"}
          </Button>
        </form>
      </Card>
    </div>
  );
}

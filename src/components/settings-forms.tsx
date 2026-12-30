"use client";

import { useActionState } from "react";
import {
  regenerateJoinCodeAction,
  renameCircleAction,
  type SettingsFormState,
} from "@/app/actions/settings";
import { CopyCodeButton } from "@/components/copy-code-button";
import {
  Button,
  Card,
  FieldError,
  FormError,
  Label,
  TextInput,
} from "@/components/ui";

const initialState: SettingsFormState = {};

export function SettingsForms({
  circleId,
  circleName,
  joinCode,
  isOwner,
}: {
  circleId: string;
  circleName: string;
  joinCode: string;
  isOwner: boolean;
}) {
  const [renameState, renameAction, renamePending] = useActionState(
    renameCircleAction,
    initialState,
  );
  const [codeState, codeAction, codePending] = useActionState(
    regenerateJoinCodeAction,
    initialState,
  );
  const currentCode = codeState.joinCode ?? joinCode;

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-lg font-semibold">Circle name</h2>
        <form action={renameAction} className="mt-4 space-y-4" noValidate>
          <input type="hidden" name="circleId" value={circleId} />
          <FormError message={renameState.error} />
          {renameState.ok ? (
            <p className="text-sm text-indigo-800" aria-live="polite">
              Circle name saved.
            </p>
          ) : null}
          <div>
            <Label htmlFor="settings-name">Name</Label>
            <TextInput
              id="settings-name"
              name="name"
              defaultValue={circleName}
              required
              maxLength={80}
            />
            <FieldError
              id="settings-name-error"
              message={renameState.fieldErrors?.name}
            />
          </div>
          <Button type="submit" className="w-full" disabled={renamePending}>
            {renamePending ? "Saving..." : "Save name"}
          </Button>
        </form>
      </Card>

      <Card className="text-center">
        <h2 className="text-lg font-semibold">Join code</h2>
        <p
          className="mt-4 font-mono text-4xl font-semibold tracking-[0.25em]"
          aria-label={`Join code ${currentCode}`}
        >
          {currentCode}
        </p>
        <div className="mt-4">
          <CopyCodeButton code={currentCode} />
        </div>
        {isOwner ? (
          <form action={codeAction} className="mt-4">
            <input type="hidden" name="circleId" value={circleId} />
            <FormError message={codeState.error} />
            <Button
              type="submit"
              variant="secondary"
              className="w-full"
              disabled={codePending}
            >
              {codePending ? "Making a new code..." : "Make a new join code"}
            </Button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-slate-600">
            Only the circle owner can make a new code.
          </p>
        )}
      </Card>
    </div>
  );
}

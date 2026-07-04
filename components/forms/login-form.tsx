"use client";

import { useFormState } from "react-dom";
import { loginAction } from "@/lib/actions";
import { emptyState, firstError } from "@/lib/forms";
import { FormField, Notice } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useFormState(loginAction, emptyState);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next || ""} />
      {state.message ? <Notice tone="error">{state.message}</Notice> : null}
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={(state.values?.email as string) || ""}
        error={firstError(state.errors, "email")}
      />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        error={firstError(state.errors, "password")}
      />
      <SubmitButton pendingText="Logging in...">Log in</SubmitButton>
    </form>
  );
}

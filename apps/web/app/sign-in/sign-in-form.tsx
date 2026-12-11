"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn, type SignInState } from "./actions";

const initialState: SignInState = {};

export function SignInForm({ next }: { readonly next: string | undefined }) {
  const [state, action, pending] = useActionState(signIn, initialState);
  return (
    <form action={action} className="flex flex-col gap-3">
      {next === undefined ? null : <input name="next" type="hidden" value={next} />}
      <label className="flex flex-col gap-1.5 text-sm" htmlFor="password">
        Password
        <Input
          aria-describedby={state.error === undefined ? undefined : "sign-in-error"}
          aria-invalid={state.error !== undefined}
          autoComplete="current-password"
          autoFocus
          className="h-10"
          id="password"
          name="password"
          required
          type="password"
        />
      </label>
      {state.error === undefined ? null : (
        <p className="text-destructive text-sm" id="sign-in-error" role="alert">
          {state.error}
        </p>
      )}
      <Button className="h-10" disabled={pending} type="submit">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

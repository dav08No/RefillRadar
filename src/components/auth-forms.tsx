"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestReset, signIn, signUp, updatePassword } from "@/app/(auth)/actions";
import type { FormState } from "@/app/(app)/produkte/actions";
import { t } from "@/lib/i18n/de-CH";
import { SubmitButton } from "./client";
import { Field, Input, Notice } from "./ui";

function Status({ state }: { state: FormState }) {
  if (!state.message) return null;
  return <Notice tone={state.ok ? "success" : "error"}>{state.message}</Notice>;
}

export function LoginForm({ allowSignup }: { allowSignup: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <Status state={state} />
      <Field id="email" label={t.auth.email}>
        <Input id="email" type="email" autoComplete="username" inputMode="email" defaultValue={state.values?.email} required />
      </Field>
      <Field id="password" label={t.auth.password}>
        <Input id="password" type="password" autoComplete="current-password" required />
      </Field>
      <SubmitButton pendingLabel="Anmelden …">{t.auth.login}</SubmitButton>
      <div className="flex flex-wrap justify-between gap-3 text-base">
        <Link href="/passwort-vergessen" className="font-semibold text-accent underline-offset-4 hover:underline">
          {t.auth.forgot}
        </Link>
        {allowSignup && (
          <Link href="/registrieren" className="font-semibold text-accent underline-offset-4 hover:underline">
            {t.auth.register}
          </Link>
        )}
      </div>
    </form>
  );
}

export function SignupForm() {
  const [state, action] = useActionState<FormState, FormData>(signUp, {});
  if (state.ok) return <Notice tone="success">{state.message}</Notice>;
  return (
    <form action={action} className="flex flex-col gap-4">
      <Status state={state} />
      <Field id="email" label={t.auth.email} error={state.errors?.email}>
        <Input id="email" type="email" autoComplete="email" inputMode="email" defaultValue={state.values?.email} required error={state.errors?.email} />
      </Field>
      <Field id="password" label={t.auth.password} hint={t.auth.passwordHint} error={state.errors?.password}>
        <Input id="password" type="password" autoComplete="new-password" minLength={10} required hint={t.auth.passwordHint} error={state.errors?.password} />
      </Field>
      <SubmitButton>{t.auth.register}</SubmitButton>
    </form>
  );
}

export function ResetForm() {
  const [state, action] = useActionState<FormState, FormData>(requestReset, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <p className="text-ink-2">{t.auth.resetText}</p>
      <Status state={state} />
      <Field id="email" label={t.auth.email} error={state.errors?.email}>
        <Input id="email" type="email" autoComplete="email" inputMode="email" defaultValue={state.values?.email} required error={state.errors?.email} />
      </Field>
      <SubmitButton pendingLabel="Wird gesendet …">{t.auth.resetSend}</SubmitButton>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(updatePassword, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <Status state={state} />
      <Field id="password" label={t.auth.password} hint={t.auth.passwordHint} error={state.errors?.password}>
        <Input id="password" type="password" autoComplete="new-password" minLength={10} required hint={t.auth.passwordHint} error={state.errors?.password} />
      </Field>
      <SubmitButton>{t.auth.newPasswordSave}</SubmitButton>
    </form>
  );
}

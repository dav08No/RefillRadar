"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/(app)/einstellungen/actions";
import type { FormState } from "@/app/(app)/produkte/actions";
import type { UserSettings } from "@/lib/database.types";
import { t } from "@/lib/i18n/de-CH";
import { SubmitButton } from "./client";
import { Field, Input, Notice } from "./ui";

function Toggle({ name, label, defaultChecked }: { name: string; label: string; defaultChecked: boolean }) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-control)] border-2 border-line bg-surface px-4">
      <span className="font-semibold">{label}</span>
      <input
        type="checkbox"
        role="switch"
        name={name}
        defaultChecked={defaultChecked}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-8 w-14 shrink-0 rounded-full bg-idle-fill transition-colors peer-checked:bg-accent peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:left-1 after:top-1 after:h-6 after:w-6 after:rounded-full after:bg-surface after:transition-transform peer-checked:after:translate-x-6"
      />
    </label>
  );
}

export function SettingsForm({ settings }: { settings: UserSettings }) {
  const [state, action] = useActionState<FormState, FormData>(saveSettings, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <Toggle name="push_enabled" label={t.settings.pushAll} defaultChecked={settings.push_enabled} />
      <Toggle name="email_enabled" label={t.settings.email} defaultChecked={settings.email_enabled} />
      <Field id="notify_email" label={t.settings.emailAddress} error={state.errors?.notify_email}>
        <Input id="notify_email" type="email" autoComplete="email" defaultValue={state.values?.notify_email ?? settings.notify_email ?? ""} error={state.errors?.notify_email} />
      </Field>
      <SubmitButton variant="secondary">{t.settings.save}</SubmitButton>
      <div aria-live="polite">
        {state.ok && <Notice tone="success">{state.message}</Notice>}
        {state.message && !state.ok && <Notice tone="error">{state.message}</Notice>}
      </div>
    </form>
  );
}

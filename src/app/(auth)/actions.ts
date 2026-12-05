"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/app/(app)/produkte/actions";
import { publicEnv, signupAllowed } from "@/lib/env";
import { t } from "@/lib/i18n/de-CH";
import { createClient } from "@/lib/supabase/server";

const credentials = z.object({
  email: z.email(t.errors.email),
  password: z.string().min(1, t.errors.required),
});

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  const values = { email: String(formData.get("email") ?? "") };
  if (!parsed.success) return { message: t.auth.invalid, values };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { message: t.auth.invalid, values };
  redirect("/");
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!signupAllowed()) return { message: t.errors.signupClosed };
  const parsed = z
    .object({ email: z.email(t.errors.email), password: z.string().min(10, t.errors.passwordShort).max(72) })
    .safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { errors, values: { email: String(formData.get("email") ?? "") } };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: `${publicEnv.siteUrl}/auth/callback` },
  });
  if (error) return { message: t.errors.generic };
  if (data.session) redirect("/");
  return { ok: true, message: t.auth.checkEmail };
}

export async function requestReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = z.email().safeParse(formData.get("email"));
  if (!email.success) return { errors: { email: t.errors.email } };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${publicEnv.siteUrl}/auth/callback?next=/passwort-neu`,
  });
  // Immer gleiche Antwort: verrät nicht, ob ein Konto existiert
  return { ok: true, message: t.auth.resetSent };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const pw = z.string().min(10, t.errors.passwordShort).max(72).safeParse(formData.get("password"));
  if (!pw.success) return { errors: { password: t.errors.passwordShort } };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: pw.data });
  if (error) return { message: t.errors.generic };
  return { ok: true, message: t.auth.passwordSaved };
}

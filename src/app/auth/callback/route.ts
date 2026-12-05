import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// Ziel von Bestätigungs- und Passwort-Reset-Links.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = searchParams.get("next") ?? "/";
  // Nur interne Pfade zulassen (kein Open Redirect)
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const go = (path: string) => NextResponse.redirect(new URL(path, origin));

  // Supabase meldet abgelaufene/ungültige Links per ?error=...
  if (searchParams.get("error")) return go("/login?fehler=link");

  const supabase = await createClient();
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  if (tokenHash && type) {
    // Funktioniert geräteübergreifend (E-Mail-Vorlage mit {{ .TokenHash }})
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    return go(error ? "/login?fehler=link" : safeNext);
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return go(safeNext);
    // Link auf anderem Gerät/Browser geöffnet als beim Registrieren:
    // Supabase hat die E-Mail bereits bestätigt, nur die Sitzung fehlt.
    return go(safeNext === "/" ? "/login?bestaetigt=1" : "/login?fehler=link");
  }

  return go("/login?fehler=link");
}

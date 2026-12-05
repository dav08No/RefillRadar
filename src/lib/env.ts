// Zentrale, typisierte Umgebungsvariablen. Fehler früh und ohne Werte im Log.
function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Umgebungsvariable fehlt: ${name}`);
  return value;
}

export const publicEnv = {
  supabaseUrl: required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  supabaseKey: required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  vapidPublicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "",
};

export const signupAllowed = () => process.env.ALLOW_SIGNUP === "true";

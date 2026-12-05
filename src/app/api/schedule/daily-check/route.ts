import { handleSchedule } from "@vercel/schedules";
import { runDailyCheck } from "@/lib/notify/check";

// Privates Ziel eines Vercel-Schedules (vercel.json > schedules.daily-check).
// Nur der Vercel-Scheduler kann diese Funktion aufrufen.
export const POST = handleSchedule(async () => {
  await runDailyCheck();
});

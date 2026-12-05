const TZ = "Europe/Zurich";

const dateFmt = new Intl.DateTimeFormat("de-CH", { weekday: "short", day: "numeric", month: "short", timeZone: TZ });
const dateLongFmt = new Intl.DateTimeFormat("de-CH", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });
const dateTimeFmt = new Intl.DateTimeFormat("de-CH", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TZ,
});

/** «Mi., 16. Dez.» */
export const formatDate = (d: Date) => dateFmt.format(d);
/** «16. Dezember 2026» */
export const formatDateLong = (d: Date) => dateLongFmt.format(d);
export const formatDateTime = (d: Date) => dateTimeFmt.format(d);

/** Zahlen ohne unnötige Nachkommastellen, Schweizer Format (1’234.5) */
export function formatNumber(n: number, maxFractionDigits = 1): string {
  return new Intl.NumberFormat("de-CH", { maximumFractionDigits: maxFractionDigits }).format(n);
}

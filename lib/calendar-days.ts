/**
 * Calendar days as plain `YYYY-MM-DD` strings. All arithmetic runs in UTC, so
 * neither a time zone nor a clock change can move a day.
 */
export function dayToDate(day: string): Date {
  return new Date(`${day}T00:00:00Z`);
}

function dateToDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The day on the user's own calendar. Call it in the browser only. */
export function localDay(now: Date): string {
  return dateToDay(
    new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())),
  );
}

export function addDays(day: string, count: number): string {
  const date = dayToDate(day);
  date.setUTCDate(date.getUTCDate() + count);
  return dateToDay(date);
}

/** Same day of another month, or that month's last day if it is shorter. */
export function addMonths(day: string, count: number): string {
  const date = dayToDate(day);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + count;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return dateToDay(
    new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay))),
  );
}

/** Six weeks from Monday that cover the month of `day`. */
export function monthGrid(day: string): string[] {
  const first = `${day.slice(0, 8)}01`;
  const daysBefore = (dayToDate(first).getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => addDays(first, i - daysBefore));
}

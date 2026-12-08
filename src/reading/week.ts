/** Today's date in a time zone, as the start of a 7-day reading. */
export function todayIn(timeZone: string, now = new Date()): { year: number; month: number; day: number } {
  const [year, month, day] = new Intl.DateTimeFormat("en-CA", { timeZone }).format(now).split("-").map(Number);
  return { year, month, day };
}

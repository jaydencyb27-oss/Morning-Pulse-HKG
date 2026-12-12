const HOUR = 3600000;
export const DAY = 24 * HOUR;
export const dayNumber = (now = Date.now()) => Math.floor((now + 4 * HOUR) / DAY);
export const hkDate = (now = Date.now()) => new Date(now + 8 * HOUR).toISOString().slice(0, 10);
export const hkHour = now => new Date(now + 8 * HOUR).getUTCHours();
export function display(date, options) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Hong_Kong", ...options }).format(new Date(date));
}
export const clock = date => display(date, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const stamp = date => display(date, { day: "numeric", month: "short", year: "numeric" }) + " · " + clock(date) + " HKT";
export const dailyDate = n => new Date(n * DAY).toISOString().slice(0, 10);
export const hash = value => {
  let h = 2166136261;
  for (const ch of String(value)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
};

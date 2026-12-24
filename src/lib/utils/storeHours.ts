export type DaySchedule = { closed: boolean; open: string; close: string };
export type WeekSchedule = Record<string, DaySchedule>; // "0" = Sunday ... "6" = Saturday

export const DAY_NAMES = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function defaultSchedule(): WeekSchedule {
  const schedule: WeekSchedule = {};
  for (let day = 0; day < 7; day += 1) {
    schedule[String(day)] = { closed: false, open: "09:00", close: "22:00" };
  }
  return schedule;
}

export function parseSchedule(raw: unknown): WeekSchedule {
  const schedule = defaultSchedule();
  if (!raw || typeof raw !== "object") return schedule;

  for (let day = 0; day < 7; day += 1) {
    const value = (raw as Record<string, unknown>)[String(day)];
    if (value && typeof value === "object") {
      const entry = value as Record<string, unknown>;
      schedule[String(day)] = {
        closed: entry.closed === true,
        open: typeof entry.open === "string" ? entry.open : "09:00",
        close: typeof entry.close === "string" ? entry.close : "22:00",
      };
    }
  }
  return schedule;
}

// A close time earlier than the open time means the store stays open past midnight.
export function validateSchedule(schedule: WeekSchedule): string | null {
  for (let day = 0; day < 7; day += 1) {
    const entry = schedule[String(day)];
    if (entry.closed) continue;
    if (!TIME.test(entry.open) || !TIME.test(entry.close)) {
      return `${DAY_NAMES[day]}: enter valid opening and closing times.`;
    }
    if (entry.open === entry.close) {
      return `${DAY_NAMES[day]}: opening and closing time cannot be the same.`;
    }
  }
  return null;
}
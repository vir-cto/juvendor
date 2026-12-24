
import type { Timestamp } from "firebase/firestore";

export type DateInput =
  | Date
  | Timestamp
  | string
  | number
  | null
  | undefined;

export interface DateFormatOptions {
  locale?: string;
  timeZone?: string;
  includeTime?: boolean;
  includeSeconds?: boolean;
}

export const DEFAULT_DATE_LOCALE = "en-IN";
export const DEFAULT_TIME_ZONE = "Asia/Kolkata";

/**
 * Converts supported date inputs into a valid Date.
 *
 * Numeric timestamps are interpreted as Unix milliseconds.
 * Firestore Timestamp instances are supported through toDate().
 */
export function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined) {
    return null;
  }

  let result: Date;

  if (value instanceof Date) {
    result = new Date(value.getTime());
  } else if (
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    result = value.toDate();
  } else if (typeof value === "number") {
    result = new Date(value);
  } else if (typeof value === "string") {
    if (!value.trim()) {
      return null;
    }

    result = new Date(value);
  } else {
    return null;
  }

  return Number.isNaN(result.getTime()) ? null : result;
}

/**
 * Returns whether the input can be converted into a valid date.
 */
export function isValidDateInput(value: DateInput): boolean {
  return toDate(value) !== null;
}

/**
 * Formats a date as a localized calendar date.
 *
 * Example:
 *   formatDate(new Date()) => "13 Oct 2026"
 */
export function formatDate(
  value: DateInput,
  options: DateFormatOptions = {},
): string {
  const date = toDate(value);

  if (!date) {
    return "—";
  }

  const formatter = new Intl.DateTimeFormat(
    options.locale ?? DEFAULT_DATE_LOCALE,
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
    },
  );

  return formatter.format(date);
}

/**
 * Formats a date with hours and minutes.
 *
 * Example:
 *   formatDateTime(new Date()) => "13 Oct 2026, 11:30 pm"
 */
export function formatDateTime(
  value: DateInput,
  options: DateFormatOptions = {},
): string {
  const date = toDate(value);

  if (!date) {
    return "—";
  }

  const formatter = new Intl.DateTimeFormat(
    options.locale ?? DEFAULT_DATE_LOCALE,
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      ...(options.includeSeconds ? { second: "2-digit" } : {}),
      hour12: true,
      timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
    },
  );

  return formatter.format(date);
}

/**
 * Formats only the time portion.
 */
export function formatTime(
  value: DateInput,
  options: DateFormatOptions = {},
): string {
  const date = toDate(value);

  if (!date) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    options.locale ?? DEFAULT_DATE_LOCALE,
    {
      hour: "2-digit",
      minute: "2-digit",
      ...(options.includeSeconds ? { second: "2-digit" } : {}),
      hour12: true,
      timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
    },
  ).format(date);
}

/**
 * Formats a date using a numeric day/month/year representation.
 *
 * Example:
 *   formatDateNumeric(date) => "13/10/2026"
 */
export function formatDateNumeric(
  value: DateInput,
  options: DateFormatOptions = {},
): string {
  const date = toDate(value);

  if (!date) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    options.locale ?? DEFAULT_DATE_LOCALE,
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
    },
  ).format(date);
}

/**
 * Formats a date for a compact table or dashboard.
 */
export function formatDateShort(
  value: DateInput,
  options: DateFormatOptions = {},
): string {
  const date = toDate(value);

  if (!date) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    options.locale ?? DEFAULT_DATE_LOCALE,
    {
      day: "numeric",
      month: "short",
      timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
    },
  ).format(date);
}

/**
 * Returns relative time such as:
 *   "just now"
 *   "5 minutes ago"
 *   "2 hours ago"
 *   "3 days ago"
 *
 * Future dates are rendered as "in ..." values.
 */
export function formatRelativeTime(
  value: DateInput,
  now: Date = new Date(),
): string {
  const date = toDate(value);

  if (!date) {
    return "—";
  }

  const differenceMs = date.getTime() - now.getTime();
  const absoluteSeconds = Math.abs(differenceMs) / 1000;
  const future = differenceMs > 0;

  if (absoluteSeconds < 45) {
    return future ? "in a few seconds" : "just now";
  }

  const units: Array<{
    seconds: number;
    unit: Intl.RelativeTimeFormatUnit;
  }> = [
    { seconds: 60, unit: "minute" },
    { seconds: 60 * 60, unit: "hour" },
    { seconds: 60 * 60 * 24, unit: "day" },
    { seconds: 60 * 60 * 24 * 7, unit: "week" },
    { seconds: 60 * 60 * 24 * 30, unit: "month" },
    { seconds: 60 * 60 * 24 * 365, unit: "year" },
  ];

  let amount = absoluteSeconds;
  let unit: Intl.RelativeTimeFormatUnit = "second";

  for (const candidate of units) {
    if (absoluteSeconds < candidate.seconds) {
      break;
    }

    amount = absoluteSeconds / candidate.seconds;
    unit = candidate.unit;
  }

  const rounded = Math.round(amount);
  const signedAmount = future ? rounded : -rounded;

  return new Intl.RelativeTimeFormat("en", {
    numeric: "auto",
  }).format(signedAmount, unit);
}

/**
 * Returns the start of the current day in local JavaScript time.
 *
 * For business-day logic that must use India Standard Time on the server,
 * implement the business timezone explicitly instead of relying on
 * the server's local timezone.
 */
export function startOfDay(value: DateInput = new Date()): Date | null {
  const date = toDate(value);

  if (!date) {
    return null;
  }

  date.setHours(0, 0, 0, 0);

  return date;
}

/**
 * Returns the end of the current day in local JavaScript time.
 */
export function endOfDay(value: DateInput = new Date()): Date | null {
  const date = toDate(value);

  if (!date) {
    return null;
  }

  date.setHours(23, 59, 59, 999);

  return date;
}

/**
 * Returns true if both values fall on the same local calendar day.
 */
export function isSameDay(
  firstValue: DateInput,
  secondValue: DateInput,
): boolean {
  const first = toDate(firstValue);
  const second = toDate(secondValue);

  if (!first || !second) {
    return false;
  }

  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

/**
 * Adds a number of calendar days to a date.
 */
export function addDays(
  value: DateInput,
  days: number,
): Date | null {
  const date = toDate(value);

  if (!date || !Number.isFinite(days)) {
    return null;
  }

  date.setDate(date.getDate() + Math.trunc(days));

  return date;
}

/**
 * Returns the number of whole elapsed days between two dates.
 */
export function differenceInDays(
  startValue: DateInput,
  endValue: DateInput,
): number | null {
  const start = toDate(startValue);
  const end = toDate(endValue);

  if (!start || !end) {
    return null;
  }

  return Math.trunc(
    (end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000),
  );
}

/**
 * Formats a date range.
 *
 * Example:
 *   formatDateRange(startDate, endDate)
 *   => "13 Oct 2026 – 20 Oct 2026"
 */
export function formatDateRange(
  startValue: DateInput,
  endValue: DateInput,
  options: DateFormatOptions = {},
): string {
  const start = toDate(startValue);
  const end = toDate(endValue);

  if (!start && !end) {
    return "—";
  }

  if (!start) {
    return `Until ${formatDate(end, options)}`;
  }

  if (!end) {
    return `From ${formatDate(start, options)}`;
  }

  return `${formatDate(start, options)} – ${formatDate(end, options)}`;
}

/**
 * Returns an ISO 8601 timestamp in UTC.
 *
 * Use this for API payloads. Do not use localized date strings
 * as machine-readable timestamps.
 */
export function toISOString(value: DateInput): string | null {
  const date = toDate(value);

  return date ? date.toISOString() : null;
}

/**
 * Converts a date into Unix epoch milliseconds.
 */
export function toUnixMilliseconds(value: DateInput): number | null {
  const date = toDate(value);

  return date ? date.getTime() : null;
}

/**
 * Converts a date into Unix epoch seconds.
 */
export function toUnixSeconds(value: DateInput): number | null {
  const date = toDate(value);

  return date ? Math.floor(date.getTime() / 1000) : null;
}

/**
 * Checks whether a date is in the past.
 */
export function isPastDate(
  value: DateInput,
  now: Date = new Date(),
): boolean {
  const date = toDate(value);

  return date !== null && date.getTime() < now.getTime();
}

/**
 * Checks whether a date is in the future.
 */
export function isFutureDate(
  value: DateInput,
  now: Date = new Date(),
): boolean {
  const date = toDate(value);

  return date !== null && date.getTime() > now.getTime();
}

/**
 * Formats a date for HTML date inputs (YYYY-MM-DD).
 *
 * Uses local calendar components rather than UTC conversion.
 */
export function toDateInputValue(value: DateInput): string {
  const date = toDate(value);

  if (!date) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Parses an HTML date input value (YYYY-MM-DD) as a local date.
 */
export function fromDateInputValue(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);

  // Reject impossible dates such as 2026-02-31.
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

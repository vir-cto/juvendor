
/**
 * File: src/lib/utils/formatters.ts
 * Project: JUONE Vendor Portal
 *
 * Purpose:
 * - Consistent formatting across all six vendor modules.
 * - Indian currency, dates, numbers, contact information, and addresses.
 * - Human-readable status labels and identifiers.
 * - Safe formatting for nullable or incomplete Firestore data.
 *
 * This file formats values for display only.
 * It does not validate payments, approve documents, or authorize actions.
 */

import type { Timestamp } from "firebase/firestore";
import type { VendorModuleId } from "@/lib/constants/modules";

/* -------------------------------------------------------------------------- */
/* Shared types                                                               */
/* -------------------------------------------------------------------------- */

export type FormatDateInput =
  | Date
  | Timestamp
  | string
  | number
  | null
  | undefined;

export type NullableString = string | null | undefined;

export interface AddressFormatInput {
  address?: NullableString;
  addressLine1?: NullableString;
  addressLine2?: NullableString;
  landmark?: NullableString;
  city?: NullableString;
  stateName?: NullableString;
  state?: NullableString;
  pincode?: NullableString;
  postalCode?: NullableString;
  country?: NullableString;
}

export interface PersonNameInput {
  firstName?: NullableString;
  middleName?: NullableString;
  lastName?: NullableString;
  fullName?: NullableString;
  displayName?: NullableString;
}

export interface StatusFormatOptions {
  separator?: string;
  uppercase?: boolean;
}

/* -------------------------------------------------------------------------- */
/* Internal helpers                                                           */
/* -------------------------------------------------------------------------- */

function cleanString(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function safeNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
}

function toValidDate(
  value: FormatDateInput,
): Date | null {
  if (value == null) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    try {
      const date = value.toDate();

      return date instanceof Date &&
        !Number.isNaN(date.getTime())
        ? date
        : null;
    } catch {
      return null;
    }
  }

  if (typeof value === "number") {
    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === "string") {
    const normalized = value.trim();

    if (!normalized) {
      return null;
    }

    const date = new Date(normalized);

    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
}

function getLocale(locale = "en-IN"): string {
  return locale;
}

/* -------------------------------------------------------------------------- */
/* Currency                                                                   */
/* -------------------------------------------------------------------------- */

const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const INR_COMPACT_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 2,
});

const NUMBER_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

const INTEGER_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

/**
 * Formats a rupee amount, for example ₹1,25,000.00.
 * Invalid or missing values return the fallback.
 */
export function formatCurrency(
  amount: number | string | null | undefined,
  fallback = "—",
): string {
  const value = safeNumber(amount);

  if (value === null) {
    return fallback;
  }

  return INR_FORMATTER.format(value);
}

/**
 * Formats a rupee amount without decimal digits.
 */
export function formatCurrencyWhole(
  amount: number | string | null | undefined,
  fallback = "—",
): string {
  const value = safeNumber(amount);

  if (value === null) {
    return fallback;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Compact currency for dashboard cards and charts.
 */
export function formatCurrencyCompact(
  amount: number | string | null | undefined,
  fallback = "—",
): string {
  const value = safeNumber(amount);

  if (value === null) {
    return fallback;
  }

  return INR_COMPACT_FORMATTER.format(value);
}

/**
 * Formats paise as rupees.
 * Example: 12550 paise -> ₹125.50.
 */
export function formatPaise(
  amountPaise: number | null | undefined,
  fallback = "—",
): string {
  if (
    typeof amountPaise !== "number" ||
    !Number.isFinite(amountPaise)
  ) {
    return fallback;
  }

  return formatCurrency(amountPaise / 100, fallback);
}

/**
 * Converts a valid rupee amount to paise.
 *
 * Throws on invalid, negative, or unsafe amounts.
 * Use the backend as the authoritative payment validator.
 */
export function rupeesToPaise(amountRupees: number): number {
  if (
    !Number.isFinite(amountRupees) ||
    amountRupees < 0
  ) {
    throw new Error("Amount must be a valid non-negative number.");
  }

  const paise = Math.round(amountRupees * 100);

  if (!Number.isSafeInteger(paise)) {
    throw new Error("Amount is outside the supported range.");
  }

  return paise;
}

/**
 * Parses common INR input strings into a number.
 * Examples: "₹1,250.50", "1,250.50", "1250".
 *
 * Returns null when the input cannot be parsed safely.
 */
export function parseCurrencyInput(
  value: string | number | null | undefined,
): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value !== "string") {
    return null;
  }

  const normalized = value
    .trim()
    .replace(/[₹,\s]/g, "");

  if (!normalized) {
    return null;
  }

  if (!/^-?\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);

  return Number.isFinite(parsed) ? parsed : null;
}

/* -------------------------------------------------------------------------- */
/* Numbers and percentages                                                    */
/* -------------------------------------------------------------------------- */

export function formatNumber(
  value: number | string | null | undefined,
  fractionDigits = 2,
  fallback = "—",
): string {
  const number = safeNumber(value);

  if (number === null) {
    return fallback;
  }

  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: Math.max(0, fractionDigits),
  }).format(number);
}

export function formatInteger(
  value: number | string | null | undefined,
  fallback = "—",
): string {
  const number = safeNumber(value);

  if (number === null) {
    return fallback;
  }

  return INTEGER_FORMATTER.format(number);
}

export function formatPercentage(
  value: number | string | null | undefined,
  fractionDigits = 1,
  fallback = "—",
): string {
  const number = safeNumber(value);

  if (number === null) {
    return fallback;
  }

  return `${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: Math.max(0, fractionDigits),
  }).format(number)}%`;
}

/**
 * Calculates percentage change from the previous value.
 * Returns null if the calculation is undefined.
 */
export function calculatePercentageChange(
  current: number,
  previous: number,
): number | null {
  if (
    !Number.isFinite(current) ||
    !Number.isFinite(previous) ||
    previous === 0
  ) {
    return null;
  }

  return ((current - previous) / Math.abs(previous)) * 100;
}

/**
 * Formats a signed change, such as +12.5% or -4.2%.
 */
export function formatSignedPercentage(
  value: number | null | undefined,
  fractionDigits = 1,
  fallback = "—",
): string {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }

  const formatted = formatPercentage(
    Math.abs(value),
    fractionDigits,
  );

  if (value > 0) {
    return `+${formatted}`;
  }

  if (value < 0) {
    return `-${formatted}`;
  }

  return formatted;
}

/* -------------------------------------------------------------------------- */
/* Dates and times                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Formats a date using the Indian locale.
 */
export function formatDate(
  value: FormatDateInput,
  fallback = "—",
): string {
  const date = toValidDate(value);

  if (!date) {
    return fallback;
  }

  return new Intl.DateTimeFormat(getLocale(), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Formats a date as DD/MM/YYYY.
 */
export function formatDateNumeric(
  value: FormatDateInput,
  fallback = "—",
): string {
  const date = toValidDate(value);

  if (!date) {
    return fallback;
  }

  return new Intl.DateTimeFormat(getLocale(), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

/**
 * Formats a date and time using the browser's local timezone.
 */
export function formatDateTime(
  value: FormatDateInput,
  fallback = "—",
): string {
  const date = toValidDate(value);

  if (!date) {
    return fallback;
  }

  return new Intl.DateTimeFormat(getLocale(), {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/**
 * Formats only the time.
 */
export function formatTime(
  value: FormatDateInput,
  fallback = "—",
): string {
  const date = toValidDate(value);

  if (!date) {
    return fallback;
  }

  return new Intl.DateTimeFormat(getLocale(), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/**
 * Formats the date and time with seconds.
 */
export function formatDateTimeWithSeconds(
  value: FormatDateInput,
  fallback = "—",
): string {
  const date = toValidDate(value);

  if (!date) {
    return fallback;
  }

  return new Intl.DateTimeFormat(getLocale(), {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
}

/**
 * Formats a date for an HTML input type="date".
 */
export function formatDateForInput(
  value: FormatDateInput,
): string {
  const date = toValidDate(value);

  if (!date) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Formats a date for an HTML input type="datetime-local".
 */
export function formatDateTimeForInput(
  value: FormatDateInput,
): string {
  const date = toValidDate(value);

  if (!date) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Converts a valid date input into an ISO timestamp.
 */
export function toISOString(
  value: FormatDateInput,
): string | null {
  const date = toValidDate(value);

  return date ? date.toISOString() : null;
}

/**
 * Formats the relative age of a timestamp.
 * Example: "5 minutes ago", "2 days ago".
 */
export function formatRelativeTime(
  value: FormatDateInput,
  fallback = "—",
): string {
  const date = toValidDate(value);

  if (!date) {
    return fallback;
  }

  const differenceMs = date.getTime() - Date.now();
  const absoluteSeconds = Math.round(
    Math.abs(differenceMs) / 1000,
  );
  const isFuture = differenceMs > 0;

  const units: Array<{
    seconds: number;
    label: Intl.RelativeTimeFormatUnit;
  }> = [
    { seconds: 60, label: "second" },
    { seconds: 60, label: "minute" },
    { seconds: 24, label: "hour" },
    { seconds: 7, label: "day" },
    { seconds: 4.34524, label: "week" },
    { seconds: 12, label: "month" },
    { seconds: Number.POSITIVE_INFINITY, label: "year" },
  ];

  let duration = absoluteSeconds;
  let unit: Intl.RelativeTimeFormatUnit = "second";

  const divisors = [
    60,
    60,
    24,
    7,
    4.34524,
    12,
  ];

  const unitNames: Intl.RelativeTimeFormatUnit[] = [
    "second",
    "minute",
    "hour",
    "day",
    "week",
    "month",
    "year",
  ];

  for (let index = 0; index < divisors.length; index += 1) {
    if (duration < divisors[index]) {
      unit = unitNames[index];
      break;
    }

    duration /= divisors[index];
    unit = unitNames[index + 1];
  }

  void units;

  const roundedDuration = Math.max(1, Math.round(duration));
  const signedDuration = isFuture
    ? roundedDuration
    : -roundedDuration;

  return new Intl.RelativeTimeFormat(getLocale(), {
    numeric: "auto",
  }).format(signedDuration, unit);
}

/**
 * Returns the calendar date difference between two dates.
 * Returns null if either input is invalid.
 */
export function differenceInCalendarDays(
  first: FormatDateInput,
  second: FormatDateInput,
): number | null {
  const firstDate = toValidDate(first);
  const secondDate = toValidDate(second);

  if (!firstDate || !secondDate) {
    return null;
  }

  const firstUtc = Date.UTC(
    firstDate.getFullYear(),
    firstDate.getMonth(),
    firstDate.getDate(),
  );

  const secondUtc = Date.UTC(
    secondDate.getFullYear(),
    secondDate.getMonth(),
    secondDate.getDate(),
  );

  return Math.round(
    (firstUtc - secondUtc) / (24 * 60 * 60 * 1000),
  );
}

/* -------------------------------------------------------------------------- */
/* Names and text                                                             */
/* -------------------------------------------------------------------------- */

export function formatPersonName(
  person: PersonNameInput | null | undefined,
  fallback = "—",
): string {
  if (!person) {
    return fallback;
  }

  const directName =
    cleanString(person.fullName) ||
    cleanString(person.displayName);

  if (directName) {
    return directName.replace(/\s+/g, " ");
  }

  const parts = [
    person.firstName,
    person.middleName,
    person.lastName,
  ]
    .map(cleanString)
    .filter(Boolean);

  return parts.length > 0
    ? parts.join(" ")
    : fallback;
}

export function formatInitials(
  name: NullableString,
  fallback = "?",
): string {
  const normalized = cleanString(name);

  if (!normalized) {
    return fallback;
  }

  const parts = normalized.split(/\s+/).filter(Boolean);

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function capitalizeFirst(
  value: NullableString,
  fallback = "—",
): string {
  const normalized = cleanString(value);

  if (!normalized) {
    return fallback;
  }

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function toTitleCase(
  value: NullableString,
  fallback = "—",
): string {
  const normalized = cleanString(value);

  if (!normalized) {
    return fallback;
  }

  return normalized
    .toLowerCase()
    .split(/\s+/)
    .map((word) =>
      word.length > 0
        ? word.charAt(0).toUpperCase() + word.slice(1)
        : "",
    )
    .join(" ");
}

export function truncateText(
  value: NullableString,
  maxLength = 100,
  suffix = "…",
): string {
  const normalized = cleanString(value);

  if (!normalized) {
    return "";
  }

  if (normalized.length <= maxLength) {
    return normalized;
  }

  if (maxLength <= suffix.length) {
    return suffix.slice(0, maxLength);
  }

  return `${normalized.slice(0, maxLength - suffix.length).trimEnd()}${suffix}`;
}

export function formatMultilineText(
  value: NullableString,
  fallback = "—",
): string {
  const normalized = cleanString(value);

  if (!normalized) {
    return fallback;
  }

  return normalized
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

/* -------------------------------------------------------------------------- */
/* Phone and email                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Normalizes an Indian phone number for display.
 * This is a formatter, not a complete phone verification routine.
 */
export function formatPhoneNumber(
  value: NullableString,
  fallback = "—",
): string {
  const normalized = cleanString(value);

  if (!normalized) {
    return fallback;
  }

  const digits = normalized.replace(/\D/g, "");

  if (digits.length === 10) {
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }

  if (digits.length === 11 && digits.startsWith("0")) {
    return `${digits.slice(0, 1)} ${digits.slice(1, 6)} ${digits.slice(6)}`;
  }

  return normalized;
}

/**
 * Masks a phone number while retaining its final four digits.
 */
export function maskPhoneNumber(
  value: NullableString,
  fallback = "—",
): string {
  const normalized = cleanString(value);

  if (!normalized) {
    return fallback;
  }

  const digits = normalized.replace(/\D/g, "");

  if (digits.length < 4) {
    return "••••";
  }

  return `••••••${digits.slice(-4)}`;
}

/**
 * Masks an email address for privacy-sensitive displays.
 */
export function maskEmail(
  value: NullableString,
  fallback = "—",
): string {
  const normalized = cleanString(value).toLowerCase();
  const separatorIndex = normalized.lastIndexOf("@");

  if (
    !normalized ||
    separatorIndex <= 0 ||
    separatorIndex === normalized.length - 1
  ) {
    return fallback;
  }

  const local = normalized.slice(0, separatorIndex);
  const domain = normalized.slice(separatorIndex + 1);

  const visibleStart = local.slice(0, Math.min(2, local.length));

  return `${visibleStart}${"•".repeat(Math.max(1, local.length - visibleStart.length))}@${domain}`;
}

export function normalizeEmail(
  value: NullableString,
): string {
  return cleanString(value).toLowerCase();
}

/* -------------------------------------------------------------------------- */
/* Address                                                                    */
/* -------------------------------------------------------------------------- */

export function formatAddress(
  address: AddressFormatInput | null | undefined,
  fallback = "—",
): string {
  if (!address) {
    return fallback;
  }

  const parts = [
    address.addressLine1,
    address.addressLine2,
    address.address,
    address.landmark,
    address.city,
    address.stateName ?? address.state,
    address.pincode ?? address.postalCode,
    address.country,
  ]
    .map(cleanString)
    .filter(Boolean);

  const uniqueParts = parts.filter(
    (part, index) =>
      parts.findIndex(
        (candidate) =>
          candidate.toLowerCase() === part.toLowerCase(),
      ) === index,
  );

  return uniqueParts.length > 0
    ? uniqueParts.join(", ")
    : fallback;
}

export function formatCityState(
  city: NullableString,
  state: NullableString,
  fallback = "—",
): string {
  const parts = [cleanString(city), cleanString(state)].filter(Boolean);

  return parts.length > 0 ? parts.join(", ") : fallback;
}

export function formatPostalCode(
  value: NullableString,
  fallback = "—",
): string {
  const normalized = cleanString(value);

  if (!normalized) {
    return fallback;
  }

  return normalized.replace(/\s+/g, "").toUpperCase();
}

/* -------------------------------------------------------------------------- */
/* Vendor modules and status labels                                           */
/* -------------------------------------------------------------------------- */

const MODULE_LABELS: Record<VendorModuleId, string> = {
  FOOD: "Food",
  MART: "Mart",
  PHARMACY: "Pharmacy",
  SHOPPING: "Shopping",
  STAY: "Stay",
  HOME_SERVICES: "Home Services",
};

export function formatModuleName(
  moduleId: VendorModuleId | string | null | undefined,
  fallback = "Unknown Module",
): string {
  if (!moduleId) {
    return fallback;
  }

  if (moduleId in MODULE_LABELS) {
    return MODULE_LABELS[moduleId as VendorModuleId];
  }

  return toTitleCase(moduleId, fallback);
}

/**
 * Converts status identifiers to readable labels.
 * Examples:
 * UNDER_REVIEW -> Under Review
 * PAYMENT_PENDING -> Payment Pending
 */
export function formatStatus(
  status: NullableString,
  options: StatusFormatOptions = {},
): string {
  const normalized = cleanString(status);

  if (!normalized) {
    return "Unknown";
  }

  const separator = options.separator ?? " ";
  const label = normalized
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, separator)
    .replace(/\s+/g, " ")
    .trim();

  return options.uppercase ? label.toUpperCase() : toTitleCase(label);
}

/* -------------------------------------------------------------------------- */
/* IDs and references                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Formats long IDs for display without changing the underlying ID.
 */
export function formatShortId(
  value: NullableString,
  visibleCharacters = 8,
  fallback = "—",
): string {
  const normalized = cleanString(value);

  if (!normalized) {
    return fallback;
  }

  if (normalized.length <= visibleCharacters) {
    return normalized;
  }

  return `${normalized.slice(0, Math.max(1, visibleCharacters))}…`;
}

/**
 * Adds a display prefix to an identifier.
 * Example: formatReference("ORD", "12345") -> "ORD-12345".
 */
export function formatReference(
  prefix: string,
  value: NullableString,
  fallback = "—",
): string {
  const normalizedPrefix = cleanString(prefix);
  const normalizedValue = cleanString(value);

  if (!normalizedValue) {
    return fallback;
  }

  if (!normalizedPrefix) {
    return normalizedValue;
  }

  return `${normalizedPrefix.toUpperCase()}-${normalizedValue}`;
}

/* -------------------------------------------------------------------------- */
/* File sizes and file names                                                  */
/* -------------------------------------------------------------------------- */

export function formatFileSize(
  bytes: number | null | undefined,
  fractionDigits = 1,
  fallback = "—",
): string {
  if (
    typeof bytes !== "number" ||
    !Number.isFinite(bytes) ||
    bytes < 0
  ) {
    return fallback;
  }

  if (bytes === 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB", "TB"];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );

  const size = bytes / Math.pow(1024, unitIndex);

  return `${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: Math.max(0, fractionDigits),
  }).format(size)} ${units[unitIndex]}`;
}

export function formatFileName(
  value: NullableString,
  maxLength = 40,
  fallback = "Unnamed file",
): string {
  const normalized = cleanString(value)
    .replace(/[\\/]+/g, "/")
    .split("/")
    .pop() ?? "";

  return normalized
    ? truncateText(normalized, maxLength)
    : fallback;
}

/* -------------------------------------------------------------------------- */
/* Ratings and quantities                                                     */
/* -------------------------------------------------------------------------- */

export function formatRating(
  value: number | string | null | undefined,
  fractionDigits = 1,
  fallback = "—",
): string {
  const rating = safeNumber(value);

  if (rating === null || rating < 0 || rating > 5) {
    return fallback;
  }

  return rating.toFixed(Math.max(0, fractionDigits));
}

export function formatQuantity(
  value: number | string | null | undefined,
  unit?: NullableString,
  fallback = "—",
): string {
  const quantity = safeNumber(value);

  if (quantity === null) {
    return fallback;
  }

  const formattedQuantity = formatNumber(quantity, 2);
  const normalizedUnit = cleanString(unit);

  return normalizedUnit
    ? `${formattedQuantity} ${normalizedUnit}`
    : formattedQuantity;
}

export function formatOrderCount(
  value: number | string | null | undefined,
  fallback = "—",
): string {
  const count = safeNumber(value);

  if (count === null || count < 0) {
    return fallback;
  }

  return INTEGER_FORMATTER.format(Math.floor(count));
}

/* -------------------------------------------------------------------------- */
/* Safe display helpers                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Returns a readable string for nullable values.
 */
export function formatDisplayValue(
  value: unknown,
  fallback = "—",
): string {
  if (value === null || value === undefined) {
    return fallback;
  }

  if (typeof value === "string") {
    return value.trim() || fallback;
  }

  if (typeof value === "number") {
    return Number.isFinite(value)
      ? NUMBER_FORMATTER.format(value)
      : fallback;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (value instanceof Date) {
    return formatDateTime(value, fallback);
  }

  if (
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return formatDateTime(value as Timestamp, fallback);
  }

  return fallback;
}

/**
 * Safely formats a boolean for common status fields.
 */
export function formatBoolean(
  value: boolean | null | undefined,
  trueLabel = "Yes",
  falseLabel = "No",
  fallback = "—",
): string {
  if (value === null || value === undefined) {
    return fallback;
  }

  return value ? trueLabel : falseLabel;
}

/**
 * Returns a user-facing fallback when a field is empty.
 */
export function formatOrFallback(
  value: NullableString,
  fallback = "Not provided",
): string {
  return cleanString(value) || fallback;
}

/**
 * Returns a stable, normalized search string.
 * Useful for case-insensitive client-side search.
 */
export function normalizeSearchText(
  value: unknown,
): string {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase("en-IN")
    .replace(/\s+/g, " ");
}

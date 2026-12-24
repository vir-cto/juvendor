/**
 * JUONE Vendor Portal — Currency Utilities
 *
 * Currency used by the application: INR (Indian Rupee).
 * Monetary amounts received from payment APIs should be stored
 * and calculated in paise (integer values).
 *
 * Examples:
 *   100 paise = ₹1.00
 *   150000 paise = ₹1,500.00
 */

export const DEFAULT_CURRENCY = "INR";
export const DEFAULT_LOCALE = "en-IN";
export const PAISE_PER_RUPEE = 100;

export interface CurrencyFormatOptions {
  locale?: string;
  currency?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  showCurrencySymbol?: boolean;
}

const DEFAULT_FORMAT_OPTIONS: Required<CurrencyFormatOptions> = {
  locale: DEFAULT_LOCALE,
  currency: DEFAULT_CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  showCurrencySymbol: true,
};

/**
 * Validates a numeric monetary amount.
 */
function assertValidAmount(amount: number): void {
  if (!Number.isFinite(amount)) {
    throw new Error("Currency amount must be a finite number.");
  }
}

/**
 * Formats a rupee amount for display.
 *
 * Example:
 *   formatCurrency(1500) => "₹1,500.00"
 */
export function formatCurrency(
  amount: number,
  options: CurrencyFormatOptions = {},
): string {
  assertValidAmount(amount);

  const config = {
    ...DEFAULT_FORMAT_OPTIONS,
    ...options,
  };

  const formatter = new Intl.NumberFormat(config.locale, {
    style: config.showCurrencySymbol ? "currency" : "decimal",
    currency: config.currency,
    minimumFractionDigits: config.minimumFractionDigits,
    maximumFractionDigits: config.maximumFractionDigits,
  });

  return formatter.format(amount);
}

/**
 * Formats a rupee amount without decimal places.
 *
 * Example:
 *   formatCurrencyCompact(1500) => "₹1,500"
 */
export function formatCurrencyCompact(
  amount: number,
  options: Omit<
    CurrencyFormatOptions,
    "minimumFractionDigits" | "maximumFractionDigits"
  > = {},
): string {
  assertValidAmount(amount);

  const config = {
    ...DEFAULT_FORMAT_OPTIONS,
    ...options,
  };

  return new Intl.NumberFormat(config.locale, {
    style: config.showCurrencySymbol ? "currency" : "decimal",
    currency: config.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Converts paise into rupees.
 *
 * Example:
 *   paiseToRupees(150000) => 1500
 */
export function paiseToRupees(paise: number): number {
  assertValidAmount(paise);

  if (!Number.isSafeInteger(paise)) {
    throw new Error("Paise must be a safe integer.");
  }

  return paise / PAISE_PER_RUPEE;
}

/**
 * Converts rupees into paise.
 *
 * The result is rounded to the nearest paise.
 *
 * Example:
 *   rupeesToPaise(1500) => 150000
 */
export function rupeesToPaise(rupees: number): number {
  assertValidAmount(rupees);

  const paise = Math.round(rupees * PAISE_PER_RUPEE);

  if (!Number.isSafeInteger(paise)) {
    throw new Error("The amount is outside the supported range.");
  }

  return paise;
}

/**
 * Formats an amount stored in paise.
 *
 * Example:
 *   formatPaise(150000) => "₹1,500.00"
 */
export function formatPaise(
  paise: number,
  options: CurrencyFormatOptions = {},
): string {
  return formatCurrency(paiseToRupees(paise), options);
}

/**
 * Formats paise without decimal places.
 *
 * Example:
 *   formatPaiseCompact(150000) => "₹1,500"
 */
export function formatPaiseCompact(
  paise: number,
  options: Omit<
    CurrencyFormatOptions,
    "minimumFractionDigits" | "maximumFractionDigits"
  > = {},
): string {
  return formatCurrencyCompact(paiseToRupees(paise), options);
}

/**
 * Safely parses a user-entered rupee amount.
 *
 * Accepts examples:
 *   "1500"
 *   "1,500"
 *   "₹1,500.50"
 *
 * Returns null for invalid input.
 */
export function parseCurrencyInput(value: string): number | null {
  const normalized = value
    .trim()
    .replace(/[₹,\s]/g, "");

  if (!normalized) {
    return null;
  }

  // Only accept standard non-negative decimal amounts.
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const amount = Number(normalized);

  if (!Number.isFinite(amount)) {
    return null;
  }

  return amount;
}

/**
 * Parses a rupee amount and returns its paise equivalent.
 *
 * Returns null if the input is invalid.
 */
export function parseCurrencyInputToPaise(
  value: string,
): number | null {
  const rupees = parseCurrencyInput(value);

  if (rupees === null) {
    return null;
  }

  const paise = Math.round(rupees * PAISE_PER_RUPEE);

  return Number.isSafeInteger(paise) ? paise : null;
}

/**
 * Validates a non-negative monetary amount.
 */
export function isValidCurrencyAmount(
  amount: unknown,
): amount is number {
  return (
    typeof amount === "number" &&
    Number.isFinite(amount) &&
    amount >= 0
  );
}

/**
 * Validates a non-negative paise amount.
 */
export function isValidPaiseAmount(
  amount: unknown,
): amount is number {
  return (
    typeof amount === "number" &&
    Number.isSafeInteger(amount) &&
    amount >= 0
  );
}

/**
 * Adds multiple paise amounts while checking safe integer bounds.
 */
export function sumPaise(amounts: number[]): number {
  let total = 0;

  for (const amount of amounts) {
    if (!Number.isSafeInteger(amount)) {
      throw new Error("Every paise amount must be a safe integer.");
    }

    total += amount;

    if (!Number.isSafeInteger(total)) {
      throw new Error("The total amount is outside the supported range.");
    }
  }

  return total;
}

/**
 * Calculates a percentage of an amount expressed in paise.
 *
 * The percentage must be between 0 and 100.
 * The result is rounded to the nearest paise.
 */
export function calculatePercentagePaise(
  amountPaise: number,
  percentage: number,
): number {
  if (!Number.isSafeInteger(amountPaise) || amountPaise < 0) {
    throw new Error("Amount must be a non-negative paise integer.");
  }

  if (
    !Number.isFinite(percentage) ||
    percentage < 0 ||
    percentage > 100
  ) {
    throw new Error("Percentage must be between 0 and 100.");
  }

  const result = Math.round((amountPaise * percentage) / 100);

  if (!Number.isSafeInteger(result)) {
    throw new Error("Calculated amount is outside the supported range.");
  }

  return result;
}

/**
 * Calculates the remaining amount after a deduction.
 *
 * Example:
 *   subtractPaise(10000, 2500) => 7500
 */
export function subtractPaise(
  totalPaise: number,
  deductionPaise: number,
): number {
  if (
    !Number.isSafeInteger(totalPaise) ||
    !Number.isSafeInteger(deductionPaise) ||
    totalPaise < 0 ||
    deductionPaise < 0
  ) {
    throw new Error("Amounts must be non-negative paise integers.");
  }

  if (deductionPaise > totalPaise) {
    throw new Error("Deduction cannot exceed the total amount.");
  }

  return totalPaise - deductionPaise;
}

/**
 * Formats a signed rupee amount.
 *
 * Useful for ledger entries where credits and debits are displayed
 * with explicit signs.
 */
export function formatSignedCurrency(
  amount: number,
  options: CurrencyFormatOptions = {},
): string {
  assertValidAmount(amount);

  if (amount > 0) {
    return `+${formatCurrency(amount, options)}`;
  }

  if (amount < 0) {
    return `-${formatCurrency(Math.abs(amount), options)}`;
  }

  return formatCurrency(0, options);
}

/**
 * Formats a signed amount stored in paise.
 */
export function formatSignedPaise(
  paise: number,
  options: CurrencyFormatOptions = {},
): string {
  if (!Number.isSafeInteger(paise)) {
    throw new Error("Paise must be a safe integer.");
  }

  return formatSignedCurrency(paiseToRupees(paise), options);
}

/**
 * Formats a value for use in an input field.
 *
 * Example:
 *   formatCurrencyInput(1500.5) => "1500.50"
 */
export function formatCurrencyInput(amount: number): string {
  assertValidAmount(amount);

  return amount.toFixed(2);
}

/**
 * Converts paise to a plain decimal string without a currency symbol.
 *
 * Useful when displaying amounts in tables or preparing presentation
 * values. Do not use formatted strings for payment calculations.
 */
export function paiseToDecimalString(paise: number): string {
  if (!Number.isSafeInteger(paise)) {
    throw new Error("Paise must be a safe integer.");
  }

  const negative = paise < 0;
  const absolutePaise = Math.abs(paise);
  const rupees = Math.floor(absolutePaise / PAISE_PER_RUPEE);
  const remainder = absolutePaise % PAISE_PER_RUPEE;

  return `${negative ? "-" : ""}${rupees}.${String(remainder).padStart(2, "0")}`;
}
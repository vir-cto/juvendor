import { auth } from "@/lib/firebase/config";

export type AuditEventCategory =
  | "PROFILE"
  | "CATALOG"
  | "ORDER"
  | "BOOKING"
  | "PAYMENT"
  | "SETTLEMENT"
  | "DOCUMENT"
  | "ONBOARDING"
  | "AUTHENTICATION"
  | "SETTINGS"
  | "SUPPORT";

export type AuditEventOutcome =
  | "SUCCESS"
  | "FAILURE"
  | "REQUESTED";

export interface AuditEventInput {
  applicationId: string;
  category: AuditEventCategory;
  action: string;
  outcome: AuditEventOutcome;
  resourceType?: string;
  resourceId?: string;
  details?: Record<string, string | number | boolean | null>;
}

export interface AuditEventResult {
  accepted: boolean;
  eventId?: string;
  message?: string;
}

const ALLOWED_CATEGORIES = new Set<AuditEventCategory>([
  "PROFILE",
  "CATALOG",
  "ORDER",
  "BOOKING",
  "PAYMENT",
  "SETTLEMENT",
  "DOCUMENT",
  "ONBOARDING",
  "AUTHENTICATION",
  "SETTINGS",
  "SUPPORT",
]);

const ALLOWED_OUTCOMES = new Set<AuditEventOutcome>([
  "SUCCESS",
  "FAILURE",
  "REQUESTED",
]);

const MAX_DETAILS_ENTRIES = 20;
const MAX_STRING_LENGTH = 500;

function requireUser() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to continue.");
  }

  return user;
}

function validateEvent(input: AuditEventInput): void {
  if (!input.applicationId.trim()) {
    throw new Error("Application ID is required.");
  }

  if (!ALLOWED_CATEGORIES.has(input.category)) {
    throw new Error("Invalid audit event category.");
  }

  if (!ALLOWED_OUTCOMES.has(input.outcome)) {
    throw new Error("Invalid audit event outcome.");
  }

  if (
    !input.action.trim() ||
    input.action.length > 100
  ) {
    throw new Error("Action must be between 1 and 100 characters.");
  }

  if (
    input.resourceType !== undefined &&
    input.resourceType.length > 100
  ) {
    throw new Error("Resource type is too long.");
  }

  if (
    input.resourceId !== undefined &&
    input.resourceId.length > 200
  ) {
    throw new Error("Resource ID is too long.");
  }

  const details = input.details ?? {};
  const entries = Object.entries(details);

  if (entries.length > MAX_DETAILS_ENTRIES) {
    throw new Error("Too many audit detail fields.");
  }

  for (const [key, value] of entries) {
    if (!key.trim() || key.length > 100) {
      throw new Error("An audit detail key is invalid.");
    }

    if (typeof value === "string" && value.length > MAX_STRING_LENGTH) {
      throw new Error(`Audit detail "${key}" is too long.`);
    }

    if (
      value !== null &&
      typeof value !== "string" &&
      typeof value !== "number" &&
      typeof value !== "boolean"
    ) {
      throw new Error(`Audit detail "${key}" has an unsupported value.`);
    }

    if (typeof value === "number" && !Number.isFinite(value)) {
      throw new Error(`Audit detail "${key}" must be a finite number.`);
    }
  }
}

export const AuditService = {
  async record(input: AuditEventInput): Promise<AuditEventResult> {
    const user = requireUser();
    validateEvent(input);

    const token = await user.getIdToken();

    const response = await fetch("/api/vendors/audit-events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        applicationId: input.applicationId,
        category: input.category,
        action: input.action.trim(),
        outcome: input.outcome,
        resourceType: input.resourceType?.trim(),
        resourceId: input.resourceId?.trim(),
        details: input.details ?? {},
      }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message || result.error || "Unable to record the audit event.",
      );
    }

    return {
      accepted: result.accepted === true,
      eventId: result.eventId,
      message: result.message,
    };
  },
};
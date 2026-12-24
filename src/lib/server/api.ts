import "server-only";

import { NextResponse } from "next/server";

import { adminAuth } from "./firebase-admin";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function jsonError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  console.error("Unhandled API error:", error);

  return NextResponse.json(
    { error: "Something went wrong. Please try again." },
    { status: 500 },
  );
}

export async function requireUser(
  request: Request,
): Promise<{ uid: string; phone: string }> {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer (.+)$/i.exec(header);

  if (!match) {
    throw new ApiError(401, "Sign in to continue.");
  }

  try {
    const decoded = await adminAuth().verifyIdToken(match[1]);
    return { uid: decoded.uid, phone: decoded.phone_number ?? "" };
  } catch {
    throw new ApiError(401, "Your session has expired. Sign in again.");
  }
}

export async function readJson(
  request: Request,
): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();

    if (body && typeof body === "object" && !Array.isArray(body)) {
      return body as Record<string, unknown>;
    }
  } catch {
    // falls through to the error below
  }

  throw new ApiError(400, "The request body must be valid JSON.");
}

export function requiredText(
  value: unknown,
  field: string,
  maxLength = 200,
): string {
  const text = typeof value === "string" ? value.trim() : "";

  if (!text) {
    throw new ApiError(400, `${field} is required.`);
  }

  if (text.length > maxLength) {
    throw new ApiError(400, `${field} is too long.`);
  }

  return text;
}

export function optionalText(value: unknown, maxLength = 200): string {
  const text = typeof value === "string" ? value.trim() : "";

  if (text.length > maxLength) {
    throw new ApiError(400, "A field is too long.");
  }

  return text;
}
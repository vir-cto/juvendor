import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { ApiError } from "./api";

const API_VERSION = "2023-08-01";

type CashfreeConfig = { clientId: string; secret: string; base: string };

function config(): CashfreeConfig {
  const clientId = process.env.CASHFREE_CLIENT_ID;
  const secret = process.env.CASHFREE_CLIENT_SECRET;

  if (!clientId || !secret) {
    throw new ApiError(503, "Payments are not configured.");
  }

  return {
    clientId,
    secret,
    base:
      process.env.CASHFREE_ENV === "production"
        ? "https://api.cashfree.com/pg"
        : "https://sandbox.cashfree.com/pg",
  };
}

export type CashfreeOrder = {
  cf_order_id?: number | string;
  order_id: string;
  order_amount: number | string;
  order_status: string;
  payment_session_id?: string;
};

async function cashfreeRequest<T>(
  path: string,
  init: { method: "GET" | "POST"; body?: unknown },
): Promise<T> {
  const settings = config();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${settings.base}${path}`, {
      method: init.method,
      headers: {
        "Content-Type": "application/json",
        "x-client-id": settings.clientId,
        "x-client-secret": settings.secret,
        "x-api-version": API_VERSION,
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
      signal: controller.signal,
      cache: "no-store",
    });

    const data: unknown = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("Cashfree request failed:", response.status, data);
      throw new ApiError(502, "The payment provider rejected the request.");
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    console.error("Cashfree request error:", error);
    throw new ApiError(502, "The payment provider could not be reached.");
  } finally {
    clearTimeout(timer);
  }
}

export function createCashfreeOrder(input: {
  orderId: string;
  amountPaise: number;
  customerId: string;
  customerPhone: string;
  returnUrl: string;
  notifyUrl?: string;
  note: string;
}): Promise<CashfreeOrder> {
  return cashfreeRequest<CashfreeOrder>("/orders", {
    method: "POST",
    body: {
      order_id: input.orderId,
      order_amount: Number((input.amountPaise / 100).toFixed(2)),
      order_currency: "INR",
      customer_details: {
        customer_id: input.customerId,
        customer_phone: input.customerPhone,
      },
      order_meta: {
        return_url: input.returnUrl,
        ...(input.notifyUrl ? { notify_url: input.notifyUrl } : {}),
      },
      order_note: input.note,
    },
  });
}

export function fetchCashfreeOrder(orderId: string): Promise<CashfreeOrder> {
  return cashfreeRequest<CashfreeOrder>(
    `/orders/${encodeURIComponent(orderId)}`,
    { method: "GET" },
  );
}

export function verifyWebhookSignature(
  rawBody: string,
  timestamp: string,
  signature: string,
): boolean {
  const secret = process.env.CASHFREE_CLIENT_SECRET;

  if (!secret || !timestamp || !signature) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(timestamp + rawBody)
    .digest("base64");

  const expectedBuffer = Buffer.from(expected);
  const receivedBuffer = Buffer.from(signature);

  return (
    expectedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(expectedBuffer, receivedBuffer)
  );
}
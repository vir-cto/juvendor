import { onSchedule } from "firebase-functions/v2/scheduler";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";

const REGION = "asia-south1";
const WEEKDAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

type Day = { closed?: boolean; open?: string; close?: string };

function toMinutes(value: unknown): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(typeof value === "string" ? value : "");
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function nowIn(timeZone: string): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: WEEKDAYS[get("weekday")] ?? 0,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

function isOpen(schedule: Record<string, Day>, day: number, minutes: number): boolean {
  const today = schedule[String(day)];
  const yesterday = schedule[String((day + 6) % 7)];

  if (today && !today.closed) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);
    if (open !== null && close !== null) {
      if (close > open && minutes >= open && minutes < close) return true;
      if (close <= open && minutes >= open) return true;
    }
  }

  if (yesterday && !yesterday.closed) {
    const open = toMinutes(yesterday.open);
    const close = toMinutes(yesterday.close);
    if (open !== null && close !== null && close <= open && minutes < close) return true;
  }

  return false;
}

export const applyStoreHours = onSchedule(
  { schedule: "every 5 minutes", region: REGION, timeoutSeconds: 120, memory: "256MiB" },
  async () => {
    const db = getFirestore();
    const nowMs = Date.now();

    // 1. Reopen stores whose pause has ended.
    const ended = await db
      .collection("vendors")
      .where("storePausedUntil", "<=", Timestamp.fromMillis(nowMs))
      .get();

    for (const vendorDoc of ended.docs) {
      const vendor = vendorDoc.data();
      let desired = "OPEN";

      if (vendor.autoStoreHours === true) {
        const { day, minutes } = nowIn(String(vendor.storeHoursTimezone ?? "Asia/Kolkata"));
        desired = isOpen((vendor.storeHours ?? {}) as Record<string, Day>, day, minutes) ? "OPEN" : "CLOSED";
      }

      await vendorDoc.ref.update({
        storeStatus: desired,
        storeStatusSource: "PAUSE_END",
        storeStatusUpdatedAt: FieldValue.serverTimestamp(),
        storePausedUntil: FieldValue.delete(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    // 2. Apply weekly opening hours.
    const snapshot = await db.collection("vendors").where("autoStoreHours", "==", true).get();
    if (snapshot.empty) return;

    let batch = db.batch();
    let pending = 0;
    let changed = 0;

    for (const vendorDoc of snapshot.docs) {
      const vendor = vendorDoc.data();

      const pausedUntil = vendor.storePausedUntil;
      if (pausedUntil instanceof Timestamp && pausedUntil.toMillis() > nowMs) continue;

      try {
        const { day, minutes } = nowIn(String(vendor.storeHoursTimezone ?? "Asia/Kolkata"));
        const desired = isOpen((vendor.storeHours ?? {}) as Record<string, Day>, day, minutes) ? "OPEN" : "CLOSED";

        // Act only when the scheduled state changes, so a manual toggle holds until the next boundary.
        if (vendor.lastScheduledState === desired) continue;

        batch.update(vendorDoc.ref, {
          storeStatus: desired,
          storeStatusSource: "SCHEDULE",
          storeStatusUpdatedAt: FieldValue.serverTimestamp(),
          lastScheduledState: desired,
          updatedAt: FieldValue.serverTimestamp(),
        });

        pending += 1;
        changed += 1;

        if (pending >= 400) {
          await batch.commit();
          batch = db.batch();
          pending = 0;
        }
      } catch (error) {
        logger.error("Store hours failed for vendor", vendorDoc.id, error);
      }
    }

    if (pending > 0) await batch.commit();
    logger.info(`Store hours applied to ${changed} vendor(s); ${ended.size} pause(s) ended.`);
  },
);
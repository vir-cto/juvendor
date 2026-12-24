import { onDocumentWritten } from "firebase-functions/v2/firestore";
import * as logger from "firebase-functions/logger";
import { notifyVendor } from "./sendPush";

const OPEN = ["REQUESTED", "PENDING"];

export const notifyVendorNewAppointment = onDocumentWritten(
  { document: "appointments/{appointmentId}", region: "asia-south1" },
  async (event) => {
    const after = event.data?.after.data();
    const before = event.data?.before.data();
    if (!after) return;
    const next = String(after.status ?? after.bookingStatus ?? "").toUpperCase();
    const prev = String(before?.status ?? before?.bookingStatus ?? "").toUpperCase();
    if (!OPEN.includes(next) || OPEN.includes(prev)) return;
    const ownerUid = String(after.ownerUid ?? "");
    const applicationId = String(after.applicationId ?? "");
    if (!ownerUid || !applicationId) return;
    try {
      await notifyVendor({
        ownerUid,
        applicationId,
        title: "New home job",
        body: "A customer asked for a home service. Accept it or offer another time.",
        data: { type: "NEW_APPOINTMENT", appointmentId: event.params.appointmentId },
      });
    } catch (error) {
      logger.error("Appointment push failed", event.params.appointmentId, error);
    }
  },
);
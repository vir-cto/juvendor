import { initializeApp } from "firebase-admin/app";

initializeApp();

export { autoRejectOrders } from "./orders/autoReject";
export {
  notifyVendorNewOrder,
  notifyVendorFromDesk,
  notifyVendorNewBooking,
} from "./notifications/sendPush";
export { syncFoodStock } from "./inventory/stockSync";
export { applyStoreHours } from "./scheduled/storeHours";
export { pharmacyExpiryJob } from "./scheduled/pharmacyExpiry";
export { processReferrals } from "./referrals/processReferrals";
export { releaseSnoozedItems } from "./scheduled/menuSnooze";
export { notifyVendorNewAppointment } from "./notifications/onAppointmentCreated";
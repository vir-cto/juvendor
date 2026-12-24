import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c
  );
}

export async function printOrderSlip(orderId: string): Promise<void> {
  const snap = await getDoc(doc(db, "vendor_orders", orderId));
  const o = snap.data();
  if (!o) return;

  const items = (Array.isArray(o.items) ? o.items : Array.isArray(o.orderItems) ? o.orderItems : []) as Record<string, unknown>[];
  const food = String(o.moduleId ?? "") === "FOOD";

  const rows = items
    .map((item) => {
      const gone = item.unavailable === true;
      const variant = item.variant ? ` <small>(${esc(item.variant)})</small>` : "";
      return `<tr style="${gone ? "text-decoration:line-through;color:#888" : ""}">
        <td style="font-weight:700;width:36px">${esc(item.quantity)}×</td>
        <td>${esc(item.name ?? item.productName ?? "Item")}${variant}${gone ? " <b>(NOT AVAILABLE)</b>" : ""}</td>
      </tr>`;
    })
    .join("");

  const created =
    o.createdAt && typeof (o.createdAt as { toDate?: () => Date }).toDate === "function"
      ? (o.createdAt as { toDate: () => Date }).toDate().toLocaleString("en-IN")
      : "";

  const awb = String((o.shipment as { awb?: unknown } | undefined)?.awb ?? "");

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${food ? "KOT" : "Packing slip"}</title>
  <style>
    body{font-family:system-ui,sans-serif;font-size:13px;margin:12px;max-width:320px}
    h1{font-size:16px;margin:0 0 4px} table{width:100%;border-collapse:collapse;margin:8px 0}
    td{padding:4px 0;border-bottom:1px dashed #bbb;vertical-align:top} .meta{color:#555;margin:2px 0}
    .note{border:1px solid #000;padding:6px;margin-top:8px}
  </style></head>
  <body onload="window.print()">
    <h1>${food ? "KITCHEN ORDER TICKET" : "PACKING SLIP"}</h1>
    <div class="meta"><b>#${esc(o.orderNumber ?? orderId)}</b></div>
    <div class="meta">${esc(created)}</div>
    <div class="meta">Customer: ${esc(String(o.customerName ?? o.customer?.name ?? "Customer").split(" ")[0])}</div>
    ${o.prepTimeMinutes ? `<div class="meta">Prep time: ${esc(o.prepTimeMinutes)} min</div>` : ""}
    ${awb ? `<div class="meta">AWB: ${esc(awb)}</div>` : ""}
    <table>${rows}</table>
    ${o.notes || o.customerNotes ? `<div class="note"><b>Note:</b> ${esc(o.notes ?? o.customerNotes)}</div>` : ""}
  </body></html>`;

  const win = window.open("", "_blank", "width=380,height=600");
  if (!win) {
    window.alert("Allow pop-ups to print the slip.");
    return;
  }
  win.document.write(html);
  win.document.close();
}
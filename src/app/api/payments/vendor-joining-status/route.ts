// import { NextResponse } from "next/server";

// import { ApiError, jsonError, requireUser } from "@/lib/server/api";
// import { syncJoiningFeeOrder, toIso } from "@/lib/server/vendor-payments";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// export async function GET(request: Request) {
//   try {
//     const { uid } = await requireUser(request);
//     const orderId = (new URL(request.url).searchParams.get("orderId") ?? "").trim();

//     if (!orderId || orderId.length > 80) {
//       throw new ApiError(400, "orderId is required.");
//     }

//     // Asks Cashfree for the real status, so the result never depends on the browser.
//     const order = await syncJoiningFeeOrder(orderId, uid);

//     return NextResponse.json({
//       orderId: order.orderId,
//       applicationId: order.applicationId,
//       status: order.status,
//       amountPaise: order.amountPaise,
//       currency: order.currency,
//       provider: order.provider,
//       paidAt: toIso(order.paidAt),
//     });
//   } catch (error) {
//     return jsonError(error);
//   }
// }






import { NextResponse } from "next/server";
import { ApiError, jsonError, requireUser } from "@/lib/server/api";
import { syncJoiningFeeOrder, toIso } from "@/lib/server/vendor-payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { uid } = await requireUser(request);
    const orderId = (new URL(request.url).searchParams.get("orderId") ?? "").trim();

    if (!orderId || orderId.length > 80) {
      throw new ApiError(400, "orderId is required.");
    }

    const order = await syncJoiningFeeOrder(orderId, uid);

    return NextResponse.json({
      orderId: order.orderId,
      applicationId: order.applicationId,
      status: order.status,
      amountPaise: order.amountPaise,
      currency: order.currency,
      provider: order.provider,
      paidAt: toIso(order.paidAt),
    });
  } catch (error) {
    return jsonError(error);
  }
}
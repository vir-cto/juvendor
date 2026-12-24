// // import { NextResponse } from "next/server";

// // import { isVendorModuleId } from "@/lib/constants/modules";
// // import { ApiError, jsonError, requireUser } from "@/lib/server/api";
// // import { resolveJoiningFee } from "@/lib/server/joining-fee";

// // export const runtime = "nodejs";
// // export const dynamic = "force-dynamic";

// // // GET /api/vendor-joining-fee?moduleId=FOOD
// // export async function GET(request: Request) {
// //   try {
// //     // Verifies the Firebase token. A fake "Bearer x" is rejected.
// //     await requireUser(request);

// //     const moduleId = (new URL(request.url).searchParams.get("moduleId") ?? "")
// //       .trim()
// //       .toUpperCase();

// //     if (!isVendorModuleId(moduleId)) {
// //       throw new ApiError(400, "Invalid or missing moduleId.");
// //     }

// //     const fee = await resolveJoiningFee(
// //       moduleId,
// //       request.headers.get("authorization"),
// //     );

// //     return NextResponse.json({
// //       moduleId,
// //       amountPaise: fee.amountPaise,
// //       currency: "INR",
// //       source: fee.source,
// //     });
// //   } catch (error) {
// //     return jsonError(error);
// //   }
// // }





// import { NextResponse } from "next/server";

// import { isVendorModuleId } from "@/lib/constants/modules";
// import { ApiError, jsonError, requireUser } from "@/lib/server/api";
// import { resolveJoiningFee } from "@/lib/server/joining-fee";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// // GET /api/vendor-joining-fee?moduleId=FOOD
// export async function GET(request: Request) {
//   try {
//     await requireUser(request);

//     const moduleId = (new URL(request.url).searchParams.get("moduleId") ?? "")
//       .trim()
//       .toUpperCase();

//     if (!isVendorModuleId(moduleId)) {
//       throw new ApiError(400, "Invalid or missing moduleId.");
//     }

//     const fee = await resolveJoiningFee(
//       moduleId,
//       request.headers.get("authorization"),
//     );

//     return NextResponse.json({
//       moduleId,
//       amountPaise: fee.amountPaise,
//       currency: "INR",
//       required: fee.required,
//       source: fee.source,
//     });
//   } catch (error) {
//     return jsonError(error);
//   }
// }













// import { NextResponse } from "next/server";
// import { isVendorModuleId } from "@/lib/constants/modules";
// import { ApiError, jsonError, requireUser } from "@/lib/server/api";
// import { resolveJoiningFee } from "@/lib/server/joining-fee";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// export async function GET(request: Request) {
//   try {
//     await requireUser(request);
//     const moduleId = (new URL(request.url).searchParams.get("moduleId") ?? "")
//       .trim()
//       .toUpperCase();
//     if (!isVendorModuleId(moduleId)) {
//       throw new ApiError(400, "Invalid or missing moduleId.");
//     }

//     const fee = await resolveJoiningFee(moduleId, request.headers.get("authorization"));
//     const required = fee.required === true && fee.amountPaise > 0;
//     return NextResponse.json({
//       moduleId,
//       amountPaise: required ? fee.amountPaise : 0,
//       currency: "INR",
//       required,
//       source: fee.source,
//     });
//   } catch (error) {
//     console.error("[vendor-joining-fee]", error);
//     const moduleId = (new URL(request.url).searchParams.get("moduleId") ?? "")
//       .trim()
//       .toUpperCase();
//     if (isVendorModuleId(moduleId)) {
//       return NextResponse.json({
//         moduleId,
//         amountPaise: 0,
//         currency: "INR",
//         required: false,
//         source: "default",
//       });
//     }
//     return jsonError(error);
//   }
// }

















import { NextResponse } from "next/server";
import { isVendorModuleId } from "@/lib/constants/modules";
import { ApiError, jsonError, requireUser } from "@/lib/server/api";
import { resolveJoiningFee } from "@/lib/server/joining-fee";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireUser(request);
    const moduleId = (new URL(request.url).searchParams.get("moduleId") ?? "").trim().toUpperCase();
    if (!isVendorModuleId(moduleId)) {
      throw new ApiError(400, "Invalid or missing moduleId.");
    }
    const fee = await resolveJoiningFee(moduleId, request.headers.get("authorization"));
    return NextResponse.json({
      moduleId,
      amountPaise: fee.amountPaise,
      currency: "INR",
      required: true,
      source: fee.source,
    });
  } catch (error) {
    return jsonError(error);
  }
}


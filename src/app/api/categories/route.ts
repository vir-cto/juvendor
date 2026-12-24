// import { NextResponse } from "next/server";
// import { isVendorModuleId } from "@/lib/constants/modules";
// import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// import { ApiError, jsonError, requireUser } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";
// import type { Category } from "@/types/category";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// // GET /api/categories?moduleId=FOOD
// export async function GET(request: Request) {
//   try {
//     await requireUser(request);

//     const moduleId = (new URL(request.url).searchParams.get("moduleId") ?? "")
//       .trim()
//       .toUpperCase();

//     if (!isVendorModuleId(moduleId)) {
//       throw new ApiError(400, "Invalid or missing moduleId.");
//     }

//     const snapshot = await adminDb()
//       .collection(COLLECTIONS.CATEGORIES)
//       .where("moduleId", "==", moduleId)
//       .where("status", "==", "ACTIVE")
//       .orderBy("displayOrder", "asc")
//       .get();

//     const categories: Category[] = snapshot.docs.map((doc) => {
//       const data = doc.data();
//       return {
//         categoryId: doc.id,
//         moduleId: data.moduleId,
//         name: data.name,
//         slug: data.slug,
//         parentCategoryId: data.parentCategoryId ?? null,
//         level: data.level ?? 1,
//         imageUrl: data.imageUrl,
//         displayOrder: data.displayOrder ?? 0,
//         status: data.status,
//         createdBy: data.createdBy ?? "ERP",
//         createdAt: data.createdAt,
//         updatedAt: data.updatedAt,
//       };
//     });

//     return NextResponse.json({
//       moduleId,
//       categories,
//     });
//   } catch (error) {
//     return jsonError(error);
//   }
// }









// import { NextResponse } from "next/server";
// import { isVendorModuleId } from "@/lib/constants/modules";
// import { categoryCollection, COLLECTIONS } from "@/lib/shared-contracts/collections";
// import { ApiError, jsonError, requireUser } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";
// import type { Category } from "@/types/category";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// // GET /api/categories?moduleId=FOOD
// export async function GET(request: Request) {
//   try {
//     await requireUser(request);

//     const moduleId = (new URL(request.url).searchParams.get("moduleId") ?? "")
//       .trim()
//       .toUpperCase();

//     if (!isVendorModuleId(moduleId)) {
//       throw new ApiError(400, "Invalid or missing moduleId.");
//     }

//     // Equality filters only: served by Firestore's automatic single-field
//     // indexes, so no composite index is needed. Sorting is done below.
//     const snapshot = await adminDb()
//       .collection(categoryCollection(moduleId))
//       .where("moduleId", "==", moduleId)
//       .where("status", "==", "ACTIVE")
//       .get();

//     const categories: Category[] = snapshot.docs
//       .map((doc) => {
//         const data = doc.data();
//         return {
//           categoryId: doc.id,
//           moduleId: data.moduleId,
//           name: String(data.name ?? ""),
//           slug: data.slug,
//           parentCategoryId: data.parentCategoryId ?? null,
//           level: data.level ?? 1,
//           imageUrl: data.imageUrl,
//           displayOrder: Number(data.displayOrder ?? 0),
//           status: data.status,
//           createdBy: data.createdBy ?? "ERP",
//           createdAt: data.createdAt,
//           updatedAt: data.updatedAt,
//         } as Category;
//       })
//       .sort(
//         (a, b) =>
//           a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
//       );

//     return NextResponse.json({
//       moduleId,
//       categories,
//     });
//   } catch (error) {
//     return jsonError(error);
//   }
// }













import { NextResponse } from "next/server";
import { isVendorModuleId } from "@/lib/constants/modules";
import { categoryCollection, COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, requireUser } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import type { Category } from "@/types/category";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/categories?moduleId=FOOD
export async function GET(request: Request) {
  try {
    await requireUser(request);

    const moduleId = (new URL(request.url).searchParams.get("moduleId") ?? "")
      .trim()
      .toUpperCase();

    if (!isVendorModuleId(moduleId)) {
      throw new ApiError(400, "Invalid or missing moduleId.");
    }

    // Filter by moduleId in Firestore, then filter for ACTIVE status and sort in memory.
    const snapshot = await adminDb()
      .collection(categoryCollection(moduleId))
      .where("moduleId", "==", moduleId)
      .get();

    const categories: Category[] = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          categoryId: doc.id,
          moduleId: data.moduleId,
          name: String(data.name ?? ""),
          slug: data.slug,
          parentCategoryId: data.parentCategoryId ?? null,
          level: data.level ?? 1,
          imageUrl: data.imageUrl,
          displayOrder: Number(data.displayOrder ?? 0),
          status: data.status ?? "ACTIVE",
          createdBy: data.createdBy ?? "ERP",
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        } as Category;
      })
      .filter((row) => row.status === "ACTIVE")
      .sort(
        (a, b) =>
          a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
      );

    return NextResponse.json({
      moduleId,
      categories,
    });
  } catch (error) {
    return jsonError(error);
  }
}
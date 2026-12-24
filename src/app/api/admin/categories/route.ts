import { NextResponse } from "next/server";
import { isVendorModuleId } from "@/lib/constants/modules";
import { categoryCollection } from "@/lib/shared-contracts/collections";
import {
  ApiError,
  jsonError,
  requireUser,
} from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import type { Category } from "@/types/category";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/categories?moduleId=FOOD
export async function GET(request: Request) {
  try {
    // TODO: Add proper admin role check later
    await requireUser(request);

    const moduleId = (new URL(request.url).searchParams.get("moduleId") ?? "")
      .trim()
      .toUpperCase();

    if (!isVendorModuleId(moduleId)) {
      throw new ApiError(400, "Invalid or missing moduleId.");
    }

    const snapshot = await adminDb()
      .collection(categoryCollection(moduleId))
      .where("moduleId", "==", moduleId)
      .orderBy("displayOrder", "asc")
      .get();

    const categories: Category[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        categoryId: doc.id,
        moduleId: data.moduleId,
        name: data.name,
        slug: data.slug,
        parentCategoryId: data.parentCategoryId ?? null,
        level: data.level ?? 1,
        imageUrl: data.imageUrl,
        displayOrder: data.displayOrder ?? 0,
        status: data.status,
        createdBy: data.createdBy ?? "ERP",
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    });

    return NextResponse.json({ categories });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST() {
  return NextResponse.json(
    { message: "Only JuERP can add a category." },
    { status: 403 },
  );
}
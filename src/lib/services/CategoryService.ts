import { auth } from "@/lib/firebase/config";
import type { VendorModuleId } from "@/lib/constants/modules";
import type { Category, CategoryTreeItem } from "@/types/category";

async function authenticatedFetch(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to continue.");
  }

  const token = await user.getIdToken();

  return fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });
}

async function readResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Failed to fetch categories.",
    );
  }

  return data as T;
}

export const CategoryService = {
  /**
   * Get all active categories for a module (flat list)
   */
  async getCategories(moduleId: VendorModuleId): Promise<Category[]> {
    const { collection, getDocs, query, where } = await import("firebase/firestore");
    const { db } = await import("@/lib/firebase/config");
    const snap = await getDocs(query(collection(db, "categories"), where("moduleId", "==", moduleId)));
    return snap.docs
      .map((item) => {
        const data = item.data();
        return {
          categoryId: item.id,
          moduleId: data.moduleId,
          name: String(data.name ?? ""),
          slug: data.slug,
          parentCategoryId: data.parentCategoryId ?? null,
          level: data.level ?? 1,
          imageUrl: data.imageUrl,
          displayOrder: Number(data.displayOrder ?? 0),
          status: data.status,
          createdBy: data.createdBy ?? "ERP",
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        } as Category;
      })
      .filter((row) => row.status === "ACTIVE")
      .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
  },

  /**
   * Get categories as tree (Main → Sub)
   */
  async getCategoryTree(moduleId: VendorModuleId): Promise<CategoryTreeItem[]> {
    const categories = await this.getCategories(moduleId);

    const mainCategories = categories
      .filter((c) => c.level === 1 && c.status === "ACTIVE")
      .sort((a, b) => a.displayOrder - b.displayOrder);

    const subCategories = categories.filter(
      (c) => c.level === 2 && c.status === "ACTIVE",
    );

    return mainCategories.map((main) => ({
      ...main,
      children: subCategories
        .filter((sub) => sub.parentCategoryId === main.categoryId)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    }));
  },

  /**
   * Get only main categories (most common use case for vendor forms)
   */
  async getMainCategories(moduleId: VendorModuleId): Promise<Category[]> {
    const categories = await this.getCategories(moduleId);
    return categories
      .filter((c) => c.level === 1 && c.status === "ACTIVE")
      .sort((a, b) => a.displayOrder - b.displayOrder);
  },
};
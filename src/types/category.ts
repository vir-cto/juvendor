import type { VendorModuleId } from "@/lib/constants/modules";

export type CategoryStatus = "ACTIVE" | "INACTIVE";

export type CategoryLevel = 1 | 2; // 1 = Main Category, 2 = Sub Category

export interface Category {
  categoryId: string;
  moduleId: VendorModuleId;
  name: string;
  slug: string;
  parentCategoryId?: string | null;
  level: CategoryLevel;
  imageUrl?: string;
  displayOrder: number;
  status: CategoryStatus;
  createdBy: "ERP" | "SYSTEM";
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CategoryTreeItem extends Category {
  children?: CategoryTreeItem[];
}

export interface CreateCategoryInput {
  moduleId: VendorModuleId;
  name: string;
  parentCategoryId?: string | null;
  imageUrl?: string;
  displayOrder?: number;
  status?: CategoryStatus;
}

export interface UpdateCategoryInput {
  name?: string;
  imageUrl?: string;
  displayOrder?: number;
  status?: CategoryStatus;
  parentCategoryId?: string | null;
}
import type { VendorModuleId } from "@/lib/constants/modules";

/**
 * Default seed categories (used only for initial setup / demo).
 * In production, Admin will manage these from ERP.
 */
export const DEFAULT_CATEGORIES: Record<
  VendorModuleId,
  Array<{ name: string; displayOrder: number }>
> = {
  FOOD: [
    { name: "Biryani", displayOrder: 1 },
    { name: "Starters", displayOrder: 2 },
    { name: "Main Course", displayOrder: 3 },
    { name: "Breads", displayOrder: 4 },
    { name: "Beverages", displayOrder: 5 },
    { name: "Desserts", displayOrder: 6 },
    { name: "Combos", displayOrder: 7 },
  ],
  MART: [
    { name: "Fruits & Vegetables", displayOrder: 1 },
    { name: "Dairy & Eggs", displayOrder: 2 },
    { name: "Snacks & Packaged Foods", displayOrder: 3 },
    { name: "Beverages", displayOrder: 4 },
    { name: "Personal Care", displayOrder: 5 },
    { name: "Household Items", displayOrder: 6 },
    { name: "Bakery", displayOrder: 7 },
  ],
  PHARMACY: [
    { name: "Medicines", displayOrder: 1 },
    { name: "Healthcare Devices", displayOrder: 2 },
    { name: "Personal Care", displayOrder: 3 },
    { name: "Baby Care", displayOrder: 4 },
    { name: "Ayurveda", displayOrder: 5 },
    { name: "Vitamins & Supplements", displayOrder: 6 },
  ],
  SHOPPING: [
    { name: "Fashion", displayOrder: 1 },
    { name: "Electronics", displayOrder: 2 },
    { name: "Home & Kitchen", displayOrder: 3 },
    { name: "Beauty & Personal Care", displayOrder: 4 },
    { name: "Sports & Fitness", displayOrder: 5 },
    { name: "Books & Stationery", displayOrder: 6 },
  ],
  STAY: [
    { name: "Hotels", displayOrder: 1 },
    { name: "Hostel / PG", displayOrder: 2 },
    { name: "Banquet / Meeting Halls", displayOrder: 3 },
    { name: "Tourism Packages", displayOrder: 4 },
  ],
  HOME_SERVICES: [
    { name: "AC & Appliance Repair", displayOrder: 1 },
    { name: "Salon & Spa", displayOrder: 2 },
    { name: "Cleaning Services", displayOrder: 3 },
    { name: "Plumbing", displayOrder: 4 },
    { name: "Electrical", displayOrder: 5 },
    { name: "Painting", displayOrder: 6 },
    { name: "Pest Control", displayOrder: 7 },
  ],
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
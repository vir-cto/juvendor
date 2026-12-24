"use client";

export type VariantDraft = {
  id: string;
  name: string;
  mrp: string;
  sellingPrice: string;
  isAvailable: boolean;
};

export type FoodExtras = {
  preparationTime: string;
  isBestseller: boolean;
  tags: string[];
  variants: VariantDraft[];
};

export const emptyFoodExtras: FoodExtras = {
  preparationTime: "",
  isBestseller: false,
  tags: [],
  variants: [],
};

export const FOOD_TAGS = [
  "Spicy",
  "Healthy",
  "Chef's special",
  "Jain",
  "Gluten-free",
  "Sugar-free",
  "High protein",
  "Contains nuts",
];

const MAX_VARIANTS = 6;

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 12);
}

export function parseFoodExtras(data: Record<string, unknown>): FoodExtras {
  return {
    preparationTime:
      Number(data.preparationTimeMinutes) > 0 ? String(data.preparationTimeMinutes) : "",
    isBestseller: data.isBestseller === true,
    tags: Array.isArray(data.tags)
      ? data.tags.filter((tag): tag is string => typeof tag === "string")
      : [],
    variants: Array.isArray(data.variants)
      ? data.variants.map((raw) => {
          const variant = (raw ?? {}) as Record<string, unknown>;
          return {
            id: typeof variant.id === "string" && variant.id ? variant.id : newId(),
            name: String(variant.name ?? ""),
            mrp: String(variant.mrp ?? ""),
            sellingPrice: String(variant.sellingPrice ?? ""),
            isAvailable: variant.isAvailable !== false,
          };
        })
      : [],
  };
}

export function validateFoodExtras(extras: FoodExtras): string | null {
  if (extras.preparationTime) {
    const minutes = Number(extras.preparationTime);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) {
      return "Preparation time must be a whole number between 1 and 240 minutes.";
    }
  }

  const seen = new Set<string>();
  for (const variant of extras.variants) {
    const name = variant.name.trim();
    const mrp = Number(variant.mrp);
    const selling = Number(variant.sellingPrice);

    if (!name) return "Give every size a name, such as Half or Full.";
    if (seen.has(name.toLowerCase())) return `The size "${name}" is listed twice.`;
    seen.add(name.toLowerCase());
    if (!(mrp > 0) || !(selling > 0)) return `Enter valid prices for the "${name}" size.`;
    if (selling > mrp) return `The selling price for "${name}" cannot be higher than its MRP.`;
  }
  return null;
}

/** When sizes exist, the item's base price is the cheapest size ("starting at"). */
export function basePriceFromVariants(
  variants: VariantDraft[]
): { mrp: number; sellingPrice: number } | null {
  const available = variants.filter((variant) => variant.isAvailable);
  const pool = available.length > 0 ? available : variants;
  if (pool.length === 0) return null;
  const cheapest = pool.reduce((best, current) =>
    Number(current.sellingPrice) < Number(best.sellingPrice) ? current : best
  );
  return { mrp: Number(cheapest.mrp), sellingPrice: Number(cheapest.sellingPrice) };
}

export function serializeFoodExtras(extras: FoodExtras) {
  return {
    preparationTimeMinutes: extras.preparationTime ? Number(extras.preparationTime) : 0,
    isBestseller: extras.isBestseller,
    tags: extras.tags,
    hasVariants: extras.variants.length > 0,
    variants: extras.variants.map((variant) => ({
      id: variant.id,
      name: variant.name.trim(),
      mrp: Math.round(Number(variant.mrp) * 100) / 100,
      sellingPrice: Math.round(Number(variant.sellingPrice) * 100) / 100,
      isAvailable: variant.isAvailable,
    })),
  };
}

type Props = {
  value: FoodExtras;
  onChange: (next: FoodExtras) => void;
  disabled?: boolean;
};

const field: React.CSSProperties = {
  width: "100%",
  minHeight: 38,
  padding: "8px 10px",
  border: "1px solid #E8DDD4",
  borderRadius: 8,
  font: "inherit",
  fontSize: 11,
  boxSizing: "border-box",
};

export default function FoodItemExtras({ value, onChange, disabled }: Props) {
  const set = (patch: Partial<FoodExtras>) => onChange({ ...value, ...patch });

  const updateVariant = (id: string, patch: Partial<VariantDraft>) =>
    set({ variants: value.variants.map((v) => (v.id === id ? { ...v, ...patch } : v)) });

  const addVariants = (names: string[]) =>
    set({
      variants: [
        ...value.variants,
        ...names
          .slice(0, MAX_VARIANTS - value.variants.length)
          .map((name) => ({ id: newId(), name, mrp: "", sellingPrice: "", isAvailable: true })),
      ],
    });

  const toggleTag = (tag: string) =>
    set({
      tags: value.tags.includes(tag)
        ? value.tags.filter((item) => item !== tag)
        : [...value.tags, tag],
    });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 11, fontWeight: 700, color: "#444444" }}>
          Preparation time (minutes)
          <input type="number" min="1" max="240" step="1" disabled={disabled} style={field}
            value={value.preparationTime} placeholder="e.g. 20"
            onChange={(e) => set({ preparationTime: e.target.value })} />
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, fontWeight: 700, color: "#444444", paddingTop: 22 }}>
          <input type="checkbox" disabled={disabled} checked={value.isBestseller}
            onChange={(e) => set({ isBestseller: e.target.checked })} />
          Mark as bestseller
        </label>
      </div>

      <div>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#444444", marginBottom: 6 }}>Tags</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {FOOD_TAGS.map((tag) => {
            const on = value.tags.includes(tag);
            return (
              <button key={tag} type="button" disabled={disabled} onClick={() => toggleTag(tag)}
                style={{ padding: "5px 10px", borderRadius: 999, fontSize: 10, cursor: "pointer",
                  border: `1px solid ${on ? "#F47B20" : "#E8DDD4"}`, background: on ? "#FFF1E4" : "#fff", color: on ? "#D96510" : "#444444" }}>
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#444444" }}>
            Sizes (optional) <span style={{ fontWeight: 400, color: "#777777" }}>- if added, the cheapest size becomes the base price</span>
          </span>
          {value.variants.length === 0 && (
            <button type="button" disabled={disabled} onClick={() => addVariants(["Half", "Full"])}
              style={{ border: 0, background: "transparent", color: "#D96510", fontSize: 10, fontWeight: 800, cursor: "pointer" }}>
              + Half / Full
            </button>
          )}
        </div>

        {value.variants.map((variant) => (
          <div key={variant.id} style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr auto auto", gap: 6, marginBottom: 6, alignItems: "center" }}>
            <input style={field} placeholder="Size name" value={variant.name} disabled={disabled}
              onChange={(e) => updateVariant(variant.id, { name: e.target.value })} />
            <input style={field} type="number" min="0.01" step="0.01" placeholder="MRP ₹" value={variant.mrp} disabled={disabled}
              onChange={(e) => updateVariant(variant.id, { mrp: e.target.value })} />
            <input style={field} type="number" min="0.01" step="0.01" placeholder="Selling ₹" value={variant.sellingPrice} disabled={disabled}
              onChange={(e) => updateVariant(variant.id, { sellingPrice: e.target.value })} />
            <label style={{ fontSize: 10, display: "flex", gap: 4, alignItems: "center" }}>
              <input type="checkbox" checked={variant.isAvailable} disabled={disabled}
                onChange={(e) => updateVariant(variant.id, { isAvailable: e.target.checked })} />
              On
            </label>
            <button type="button" disabled={disabled} aria-label="Remove size"
              onClick={() => set({ variants: value.variants.filter((v) => v.id !== variant.id) })}
              style={{ border: 0, background: "transparent", color: "#b91c1c", cursor: "pointer", fontSize: 16 }}>×</button>
          </div>
        ))}

        {value.variants.length > 0 && value.variants.length < MAX_VARIANTS && (
          <button type="button" disabled={disabled} onClick={() => addVariants([""])}
            style={{ border: 0, background: "transparent", color: "#D96510", fontSize: 10, fontWeight: 800, cursor: "pointer" }}>
            + Add size
          </button>
        )}
      </div>
    </div>
  );
}

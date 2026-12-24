"use client";

import { ui } from "@/lib/ui/pageStyles";

export type VariantInput = {
  id: string;
  label: string;
  sku: string;
  mrp: string;
  sellingPrice: string;
  stockQuantity: string;
};

export type VariantRecord = {
  id: string;
  label: string;
  sku: string;
  mrp: number;
  sellingPrice: number;
  stockQuantity: number;
};

export function parseVariants(raw: unknown): VariantInput[] {
  if (!Array.isArray(raw)) return [];

  return raw.map((entry, index) => {
    const v = (entry ?? {}) as Record<string, unknown>;
    return {
      id: String(v.id ?? `v${index}`),
      label: String(v.label ?? ""),
      sku: String(v.sku ?? ""),
      mrp: String(v.mrp ?? ""),
      sellingPrice: String(v.sellingPrice ?? ""),
      stockQuantity: String(v.stockQuantity ?? "0"),
    };
  });
}

export function validateVariants(list: VariantInput[]): string | null {
  const seen = new Set<string>();

  for (const v of list) {
    const label = v.label.trim().toLowerCase();
    if (!label) return "Give every variant a name, for example M / Blue.";
    if (seen.has(label)) return `The variant "${v.label}" is listed twice.`;
    seen.add(label);

    const mrp = Number(v.mrp);
    const selling = Number(v.sellingPrice);
    const stock = Number(v.stockQuantity);

    if (!Number.isFinite(mrp) || mrp <= 0) return `Enter a valid MRP for "${v.label}".`;
    if (!Number.isFinite(selling) || selling <= 0) return `Enter a valid selling price for "${v.label}".`;
    if (selling > mrp) return `"${v.label}": selling price cannot be higher than MRP.`;
    if (!Number.isInteger(stock) || stock < 0) return `"${v.label}": stock must be a whole number, zero or more.`;
  }

  return null;
}

export function serializeVariants(list: VariantInput[]): VariantRecord[] {
  return list.map((v) => ({
    id: v.id,
    label: v.label.trim(),
    sku: v.sku.trim(),
    mrp: Math.round(Number(v.mrp) * 100) / 100,
    sellingPrice: Math.round(Number(v.sellingPrice) * 100) / 100,
    stockQuantity: Math.trunc(Number(v.stockQuantity)),
  }));
}

export default function ShoppingVariants({
  value,
  onChange,
  disabled,
}: {
  value: VariantInput[];
  onChange: (next: VariantInput[]) => void;
  disabled?: boolean;
}) {
  function update(id: string, patch: Partial<VariantInput>) {
    onChange(value.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  }

  function add() {
    onChange([
      ...value,
      { id: `v${Date.now()}`, label: "", sku: "", mrp: "", sellingPrice: "", stockQuantity: "0" },
    ]);
  }

  return (
    <div style={{ border: "1px solid #E8DDD4", borderRadius: 10, padding: 14 }}>
      <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 4 }}>Variants (size, colour)</div>
      <div style={ui.muted}>
        Optional. When you add variants, each one has its own price and stock. The product shows the lowest
        price and the total stock.
      </div>

      {value.map((v) => (
        <div key={v.id} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr 0.8fr auto", gap: 8, marginTop: 10, alignItems: "end" }}>
          <label style={ui.label}>
            Name
            <input style={ui.input} disabled={disabled} value={v.label} placeholder="M / Blue" onChange={(e) => update(v.id, { label: e.target.value })} />
          </label>
          <label style={ui.label}>
            SKU
            <input style={ui.input} disabled={disabled} value={v.sku} onChange={(e) => update(v.id, { sku: e.target.value })} />
          </label>
          <label style={ui.label}>
            MRP (₹)
            <input style={ui.input} disabled={disabled} type="number" min="0" step="0.01" value={v.mrp} onChange={(e) => update(v.id, { mrp: e.target.value })} />
          </label>
          <label style={ui.label}>
            Selling (₹)
            <input style={ui.input} disabled={disabled} type="number" min="0" step="0.01" value={v.sellingPrice} onChange={(e) => update(v.id, { sellingPrice: e.target.value })} />
          </label>
          <label style={ui.label}>
            Stock
            <input style={ui.input} disabled={disabled} type="number" min="0" step="1" value={v.stockQuantity} onChange={(e) => update(v.id, { stockQuantity: e.target.value })} />
          </label>
          <button type="button" style={ui.secondary} disabled={disabled} onClick={() => onChange(value.filter((x) => x.id !== v.id))}>
            Remove
          </button>
        </div>
      ))}

      <button type="button" style={{ ...ui.secondary, marginTop: 12 }} disabled={disabled} onClick={add}>
        + Add variant
      </button>
    </div>
  );
}
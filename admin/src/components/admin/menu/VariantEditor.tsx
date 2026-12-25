import { Plus, Trash2 } from "lucide-react";
import { newVariantDraft, type VariantDraft } from "../../../lib/variants";

interface Props {
  variants: VariantDraft[];
  error?: string;
  onChange: (variants: VariantDraft[]) => void;
}

export default function VariantEditor({ variants, error, onChange }: Props) {
  const update = (key: string, next: Partial<VariantDraft>) =>
    onChange(variants.map((v) => (v.key === key ? { ...v, ...next } : v)));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold text-slate-700">Variants</label>
        <button
          type="button"
          onClick={() => onChange([...variants, newVariantDraft()])}
          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-900 hover:text-amber-800"
        >
          <Plus size={14} />
          Add variant
        </button>
      </div>

      {variants.length === 0 && (
        <p className="text-xs text-slate-500">
          No variants. The item sells at its base price.
        </p>
      )}

      {variants.map((variant) => (
        <div key={variant.key} className="flex items-center gap-2">
          <input
            value={variant.name}
            onChange={(event) => update(variant.key, { name: event.target.value })}
            aria-label="Variant name"
            placeholder="e.g. Large"
            className="flex-1 min-w-0 border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="number"
            step="0.01"
            value={variant.price}
            onChange={(event) => update(variant.key, { price: event.target.value })}
            aria-label="Variant price"
            placeholder="Price"
            className="w-28 border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-1 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={variant.isAvailable}
              onChange={(event) => update(variant.key, { isAvailable: event.target.checked })}
              className="w-4 h-4"
            />
            Available
          </label>
          <button
            type="button"
            onClick={() => onChange(variants.filter((v) => v.key !== variant.key))}
            aria-label="Remove variant"
            className="p-2 rounded-lg text-rose-500 hover:bg-rose-50"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}

      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}

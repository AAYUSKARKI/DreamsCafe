import type { FormEvent } from "react";
import type { Category, MenuItem } from "../../../types";
import { X } from "lucide-react";
import type { VariantDraft } from "../../../lib/variants";
import VariantEditor from "./VariantEditor";

interface ItemFormState {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  imageFile: File | null;
  isVeg: boolean;
  isAvailable: boolean;
  variants: VariantDraft[];
}

interface Props {
  isOpen: boolean;
  isSaving: boolean;
  form: ItemFormState;
  errors: {
    name?: string;
    price?: string;
    categoryId?: string;
    imageFile?: string;
    variants?: string;
  };
  categories: Category[];
  editingItem: MenuItem | null;
  onChange: (next: Partial<ItemFormState>) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export default function MenuItemModal({
  isOpen,
  isSaving,
  form,
  errors,
  categories,
  editingItem,
  onChange,
  onClose,
  onSubmit,
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              {editingItem ? "Edit Menu Item" : "Add Menu Item"}
            </h3>
            <p className="text-xs text-slate-500">
              {editingItem
                ? "Update details for this menu item."
                : "Create a new item for your menu catalog."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Item Name
            </label>
            <input
              value={form.name}
              onChange={(event) => onChange({ name: event.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              placeholder="e.g. Himalayan Latte"
            />
            {errors.name && (
              <p className="text-xs text-rose-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(event) =>
                onChange({ description: event.target.value })
              }
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm resize-none"
              placeholder="Short description for staff and customers."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Base Price (NPR)
              </label>
              <input
                type="number"
                step="0.01"
                value={form.price}
                onChange={(event) => onChange({ price: event.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                placeholder="0.00"
              />
              {errors.price && (
                <p className="text-xs text-rose-600 mt-1">{errors.price}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={form.categoryId}
                // size={10}
                onChange={(event) =>
                  onChange({ categoryId: event.target.value })
                }
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="text-xs text-rose-600 mt-1">
                  {errors.categoryId}
                </p>
              )}
            </div>
          </div>

          <VariantEditor
            variants={form.variants}
            error={errors.variants}
            onChange={(variants) => onChange({ variants })}
          />

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Item Image
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(event) =>
                onChange({ imageFile: event.target.files?.[0] ?? null })
              }
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
            />
            {errors.imageFile && (
              <p className="text-xs text-rose-600 mt-1">{errors.imageFile}</p>
            )}
            {form.imageFile && (
              <p className="text-xs text-slate-500 mt-1">
                Selected: {form.imageFile.name}
              </p>
            )}
            {!form.imageFile && editingItem?.image && (
              <div className="mt-3 flex items-center gap-3">
                <img
                  src={editingItem.image}
                  alt={editingItem.name}
                  className="w-16 h-12 rounded-lg object-cover border border-slate-200"
                />
                <span className="text-xs text-slate-500">Current image</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.isVeg}
                onChange={(event) => onChange({ isVeg: event.target.checked })}
                className="w-4 h-4"
              />
              Vegetarian
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(event) =>
                  onChange({ isAvailable: event.target.checked })
                }
                className="w-4 h-4"
              />
              Available for sale
            </label>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border border-slate-200 rounded-xl py-2 text-sm font-semibold text-slate-600 hover:bg-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="flex-1 bg-amber-900 hover:bg-amber-800 text-white rounded-xl py-2 text-sm font-semibold disabled:opacity-70"
          >
            {isSaving ? "Saving..." : editingItem ? "Save Changes" : "Save Item"}
          </button>
        </div>
      </form>
    </div>
  );
}
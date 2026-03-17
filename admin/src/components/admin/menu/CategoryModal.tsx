import type { FormEvent } from "react";
import { X } from "lucide-react";
import type { Category } from "../../../types";

interface CategoryFormState {
  name: string;
  order: string;
}

interface Props {
  isOpen: boolean;
  isSaving: boolean;
  form: CategoryFormState;
  errors: {
    name?: string;
    order?: string;
  };
  editingCategory: Category | null;
  onChange: (next: Partial<CategoryFormState>) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export default function CategoryModal({
  isOpen,
  isSaving,
  form,
  errors,
  editingCategory,
  onChange,
  onClose,
  onSubmit,
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              {editingCategory ? "Edit Category" : "Add Category"}
            </h3>
            <p className="text-xs text-slate-500">
              {editingCategory
                ? "Update category details."
                : "Create a new category for menu items."}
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

        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Category Name
            </label>
            <input
              value={form.name}
              onChange={(event) => onChange({ name: event.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              placeholder="e.g. Coffee"
            />
            {errors.name && (
              <p className="text-xs text-rose-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Display Order (optional)
            </label>
            <input
              type="number"
              value={form.order}
              onChange={(event) => onChange({ order: event.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              placeholder="1"
            />
            {errors.order && (
              <p className="text-xs text-rose-600 mt-1">{errors.order}</p>
            )}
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
            {isSaving
              ? "Saving..."
              : editingCategory
                ? "Save Changes"
                : "Save Category"}
          </button>
        </div>
      </form>
    </div>
  );
}

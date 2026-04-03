import type { FormEvent } from "react";
import { Loader, X } from "lucide-react";
import type { Category } from "../../../types";

interface CategoryFormState {
  name: string;
}

interface Props {
  isOpen: boolean;
  isSaving: boolean;
  form: CategoryFormState;
  errors: {
    name?: string;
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
        className="flex max-h-[calc(100vh-2rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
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
            disabled={isSaving}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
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
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-4 py-4 sm:flex-row sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="flex-1 border border-slate-200 rounded-xl py-2 text-sm font-semibold text-slate-600 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="flex-1 bg-amber-900 hover:bg-amber-800 text-white rounded-xl py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {isSaving && <Loader size={16} className="animate-spin" />}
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

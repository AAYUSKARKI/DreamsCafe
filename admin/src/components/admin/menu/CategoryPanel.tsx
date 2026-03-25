import type { Category, MenuItem } from "../../../types";
import { Pencil, Power, Trash2 } from "lucide-react";
import StatusBadge from "../../common/StatusBadge";

interface Props {
  categories: Category[];
  menuItems: MenuItem[];
  activeCategory: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  onToggleActive: (category: Category) => void;
}

export default function CategoryPanel({
  categories,
  menuItems,
  activeCategory,
  onSelect,
  onAdd,
  onEdit,
  onDelete,
  onToggleActive,
}: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col min-h-0">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
          Categories
        </p>
        <button
          onClick={onAdd}
          className="text-xs font-semibold text-amber-900 hover:text-amber-800"
        >
          + Add
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
        {categories.map((category) => {
          const isActive = activeCategory === category.id;
          return (
            <div
              key={category.id}
              onClick={() => onSelect(category.id)}
              role="button"
              tabIndex={0}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm cursor-pointer ${
                isActive
                  ? "bg-amber-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <div className="flex-1 text-left">
                <p>{category.name}</p>
                <div className="mt-1">
                  <StatusBadge label={category.isActive ? "ACTIVE" : "INACTIVE"} />
                </div>
              </div>
              <span className="text-xs">
                {menuItems.filter((item) => item.categoryId === category.id)
                  .length ?? 0}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onToggleActive(category);
                  }}
                  className={`p-1 rounded ${
                    isActive
                      ? "text-white/80 hover:text-white"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Power size={14} />
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEdit(category);
                  }}
                  className={`p-1 rounded ${
                    isActive
                      ? "text-white/80 hover:text-white"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete(category);
                  }}
                  className={`p-1 rounded ${
                    isActive
                      ? "text-white/80 hover:text-white"
                      : "text-rose-500 hover:text-rose-700"
                  }`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

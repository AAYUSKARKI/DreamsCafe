import { useMemo, useState } from "react";
import type { Category, MenuItem } from "../../../types";
import { Pencil, Power, Trash2 } from "lucide-react";
import StatusBadge from "../../common/StatusBadge";

export type CategoryStatusFilter = "all" | "active" | "inactive";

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

const FILTER_OPTIONS: { value: CategoryStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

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
  const [statusFilter, setStatusFilter] = useState<CategoryStatusFilter>("all");

  const counts = useMemo(() => {
    const active = categories.filter((c) => c.isActive).length;
    return {
      all: categories.length,
      active,
      inactive: categories.length - active,
    };
  }, [categories]);

  const visibleCategories = useMemo(() => {
    if (statusFilter === "active") {
      return categories.filter((c) => c.isActive);
    }
    if (statusFilter === "inactive") {
      return categories.filter((c) => !c.isActive);
    }
    return categories;
  }, [categories, statusFilter]);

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

      {/* All / Active / Inactive filter toggle */}
      <div
        role="tablist"
        aria-label="Filter categories by status"
        className="grid grid-cols-3 gap-1 p-1 mb-3 rounded-xl bg-slate-100"
      >
        {FILTER_OPTIONS.map((option) => {
          const isCurrent = statusFilter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setStatusFilter(option.value)}
              className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1 ${
                isCurrent
                  ? "bg-white text-amber-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>{option.label}</span>
              <span className="text-[10px] opacity-70">{counts[option.value]}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
        {visibleCategories.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            {statusFilter === "inactive"
              ? "No archived categories."
              : statusFilter === "active"
                ? "No active categories."
                : "No categories yet."}
          </div>
        ) : (
          visibleCategories.map((category) => {
            const isSelected = activeCategory === category.id;
            const activeItemCount = menuItems.filter(
              (item) => item.categoryId === category.id && item.isActive !== false
            ).length;

            return (
              <div
                key={category.id}
                onClick={() => onSelect(category.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(category.id);
                  }
                }}
                role="button"
                tabIndex={0}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm cursor-pointer ${
                  isSelected
                    ? "bg-amber-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                } ${!category.isActive ? "opacity-65" : ""}`}
              >
                <div className="flex-1 text-left">
                  <p>{category.name}</p>
                  <div className="mt-1">
                    <StatusBadge
                      label={category.isActive ? "ACTIVE" : "INACTIVE"}
                    />
                  </div>
                </div>
                <span
                  className="text-xs"
                  title="Active menu items in this category"
                >
                  {activeItemCount}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title={
                      category.isActive ? "Deactivate category" : "Restore category"
                    }
                    aria-label={
                      category.isActive
                        ? "Deactivate category"
                        : "Restore category"
                    }
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleActive(category);
                    }}
                    className={`p-1 rounded ${
                      isSelected
                        ? "text-white/80 hover:text-white"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Power size={14} />
                  </button>
                  <button
                    type="button"
                    title="Edit category"
                    aria-label="Edit category"
                    onClick={(event) => {
                      event.stopPropagation();
                      onEdit(category);
                    }}
                    className={`p-1 rounded ${
                      isSelected
                        ? "text-white/80 hover:text-white"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={!category.isActive}
                    title={
                      category.isActive
                        ? "Archive category"
                        : "Already inactive (use power button to restore)"
                    }
                    aria-label="Archive category"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (!category.isActive) return;
                      onDelete(category);
                    }}
                    className={`p-1 rounded disabled:opacity-35 disabled:cursor-not-allowed ${
                      isSelected
                        ? "text-white/80 hover:text-white"
                        : "text-rose-500 hover:text-rose-700"
                    }`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
import { Pencil, Search, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import type { MenuItem } from "../../../types";
import PaginationBar from "../../common/PaginationBar";
import StatePanel from "../../common/StatePanel";

interface Props {
  search: string;
  isGlobalSearch: boolean;
  activeCategoryName?: string;
  onSearchChange: (value: string) => void;
  items: MenuItem[];
  isLoading: boolean;
  error: string | null;
  totalItems: number;
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  onToggleAvailability: (item: MenuItem) => void;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
  onPageChange: (page: number) => void;
}

export default function MenuItemsPanel({
  search,
  isGlobalSearch,
  activeCategoryName,
  onSearchChange,
  items,
  isLoading,
  error,
  totalItems,
  currentPage,
  totalPages,
  startIndex,
  endIndex,
  onToggleAvailability,
  onEdit,
  onDelete,
  onPageChange,
}: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col min-h-0">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        <div className="space-y-1">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search all menu items..."
              className="pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <p className="text-xs text-slate-500">
            {isGlobalSearch
              ? "Showing matches from all categories"
              : `Browsing ${activeCategoryName ?? "all categories"}`}
          </p>
        </div>
        <span className="text-xs text-slate-500">{items.length} items</span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-4">
        {isLoading ? (
          <StatePanel title="Loading menu items..." />
        ) : error ? (
          <StatePanel title={error} tone="error" />
        ) : items.length === 0 ? (
          <StatePanel title="No items match the current filters." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col"
              >
                <div className="relative">
                  <img
                    src={item.image ?? ''}
                    alt={item.name}
                    className="w-full h-40 object-cover"
                  />
                  <span className="absolute left-3 top-3 bg-white/90 text-xs font-semibold px-2 py-1 rounded-full">
                    {item.isVeg ? "Veg" : "Non-Veg"}
                  </span>
                  <button
                    onClick={() => onToggleAvailability(item)}
                    className={`absolute right-3 top-3 inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                      item.isAvailable
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {item.isAvailable ? (
                      <ToggleRight size={14} />
                    ) : (
                      <ToggleLeft size={14} />
                    )}
                    {item.isAvailable ? "Available" : "Out of stock"}
                  </button>
                </div>

                <div className="p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {item.category?.name ?? "General"}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-amber-900">
                      NPR {Number(item.price).toFixed(2)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">{item.description}</p>

                  {(item.variants?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {[...item.variants]
                        .sort((a, b) => a.displayOrder - b.displayOrder)
                        .map((variant) => (
                          <span
                            key={variant.id}
                            title={variant.isAvailable ? undefined : "Out of stock"}
                            className={`text-xs px-2 py-1 rounded-full bg-slate-100 ${
                              variant.isAvailable
                                ? "text-slate-700"
                                : "text-slate-400 line-through"
                            }`}
                          >
                            {variant.name} · NPR {Number(variant.price).toFixed(2)}
                          </span>
                        ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      ID: {item.id.slice(0, 8)}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onEdit(item)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete(item)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <PaginationBar
        currentPage={currentPage}
        totalPages={totalPages}
        startIndex={startIndex}
        endIndex={endIndex}
        totalItems={totalItems}
        onPageChange={onPageChange}
      />
    </div>
  );
}
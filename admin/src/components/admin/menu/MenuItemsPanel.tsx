import { Pencil, Search, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import type { MenuItem } from "../../../types";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  items: MenuItem[];
  onToggleAvailability: (item: MenuItem) => void;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
}

export default function MenuItemsPanel({
  search,
  onSearchChange,
  items,
  onToggleAvailability,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col min-h-0">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search menu item..."
            className="pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <span className="text-xs text-slate-500">{items.length} items</span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-4">
        {items.length === 0 ? (
          <div className="text-center py-12 text-sm text-slate-500">
            No items match the current filters.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col"
              >
                <div className="relative">
                  <img
                    src={item.image}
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
    </div>
  );
}

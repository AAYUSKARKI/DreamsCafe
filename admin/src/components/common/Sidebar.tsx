import { CoffeeIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface SidebarItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string;
}

interface SidebarProps {
  items: SidebarItem[];
  pinnedItems?: SidebarItem[];
  activeItem: string;
  onItemClick: (item: string) => void;
  subtitle?: string;
  bottomContent?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export default function Sidebar({
  items,
  pinnedItems,
  activeItem,
  onItemClick,
  subtitle,
  bottomContent,
  footer,
  className = "",
}: SidebarProps) {
  return (
    <aside
      className={`flex h-full w-64 max-w-full flex-col border-r border-slate-200 bg-white text-slate-900 ${className}`}
    >
      <div className="p-5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-amber-900 text-white flex items-center justify-center shadow-sm">
            <CoffeeIcon size={18} />
          </div>
          <div>
            <p className="text-sm font-semibold">Dreams Cafe</p>
            {subtitle ? (
              <p className="text-xs text-slate-500">{subtitle}</p>
            ) : null}
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 pb-4 overflow-y-auto">
        <p className="px-3 text-[11px] font-semibold uppercase text-slate-400 mb-3">
          Items Category
        </p>
        <ul className="space-y-1">
          {items.map((item) => {
            const isActive = activeItem === item.id;
            return (
              <li key={item.id}>
                <button
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-amber-900 text-white shadow-sm"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                  onClick={() => onItemClick(item.id)}
                >
                  <span className="shrink-0">
                    {item.icon ? item.icon : null}
                  </span>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge ? (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {pinnedItems && pinnedItems.length > 0 ? (
        <div className="px-3 pb-4">
          <p className="px-3 text-[11px] font-semibold uppercase text-slate-400 mb-3">
            Quick Access
          </p>
          <ul className="space-y-1">
            {pinnedItems.map((item) => {
              const isActive = activeItem === item.id;
              return (
                <li key={item.id}>
                  <button
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      isActive
                        ? "bg-amber-900 text-white shadow-sm"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                    onClick={() => onItemClick(item.id)}
                  >
                    <span className="shrink-0">
                      {item.icon ? item.icon : null}
                    </span>
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge ? (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {bottomContent ? <div className="px-3 pb-4">{bottomContent}</div> : null}

      {footer ? (
        <div className="border-t border-slate-200 p-4">{footer}</div>
      ) : null}
    </aside>
  );
}

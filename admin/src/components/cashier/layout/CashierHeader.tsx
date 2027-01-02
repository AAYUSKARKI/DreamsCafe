import {
  RefreshCw,
  Search as SearchIcon,
  Wifi,
  WifiOff,
} from "lucide-react";
import type { ReactNode } from "react";
import SearchBar from "../SeachBar";

interface CashierHeaderProps {
  title: string;
  icon: ReactNode;
  showSearch: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  isSpecialSection: boolean;
  isOnline: boolean;
  isSearchMode: boolean;
  isMenuCached: boolean;
  isSearchCached: boolean;
  isMenuRefreshing: boolean;
  onRefreshMenuItems: () => void;
}

export default function CashierHeader({
  title,
  icon,
  showSearch,
  searchQuery,
  onSearchChange,
  isSpecialSection,
  isOnline,
  isSearchMode,
  isMenuCached,
  isSearchCached,
  isMenuRefreshing,
  onRefreshMenuItems,
}: CashierHeaderProps) {
  return (
    <header className="px-6 py-4 border-b border-amber-100 bg-white/80 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex shrink-0 items-center gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
              {icon}
              {title}
            </h1>
          </div>

          {!isSpecialSection && (
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                isOnline
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
              {isOnline ? "Online" : "Offline"}
            </div>
          )}

          {isSearchMode && (
            <div className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-blue-100 text-blue-700 font-medium">
              <SearchIcon size={12} />
              Global Search
            </div>
          )}

          {isMenuCached && !isSearchMode && (
            <div className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-indigo-100 text-indigo-700 font-medium">
              Cached
            </div>
          )}

          {isSearchCached && isSearchMode && (
            <div className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-indigo-100 text-indigo-700 font-medium">
              Cached Results
            </div>
          )}

          {!isSpecialSection && !isSearchMode && isMenuRefreshing && (
            <button
              onClick={onRefreshMenuItems}
              disabled
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 disabled:opacity-50 animate-spin"
              title="Refreshing menu..."
            >
              <RefreshCw size={16} />
            </button>
          )}
        </div>

        {showSearch && (
          <div className="flex min-w-0 flex-1 justify-end">
            <div className="w-full max-w-md">
              <SearchBar value={searchQuery} onChange={onSearchChange} />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
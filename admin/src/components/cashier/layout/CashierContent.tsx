import { AlertCircle, ShoppingBag } from "lucide-react";
import type { ReactNode } from "react";
import type { Category, MenuItem } from "../../../types";
import MenuGrid from "../menu/MenuGrid";
import MenuBookView from "../menu/MenuBookView";

interface CashierContentProps {
  categoriesError: string | null;
  onRetryCategories: () => void;
  activeItem: string;
  specialSections: Partial<Record<string, ReactNode>>;
  categories?: Category[];
  isBookView?: boolean;
  menuItems: MenuItem[];
  filteredItems: MenuItem[];
  isMenuLoading: boolean;
  menuError: string | null;
  menuErrorType: string | null;
  isMenuCached: boolean;
  isMenuRefreshing: boolean;
  isSearchMode: boolean;
  onRefreshMenuItems: () => void;
}

export default function CashierContent({
  categoriesError,
  onRetryCategories,
  activeItem,
  specialSections,
  categories = [],
  isBookView = false,
  menuItems,
  filteredItems,
  isMenuLoading,
  menuError,
  menuErrorType,
  isMenuCached,
  isMenuRefreshing,
  isSearchMode,
  onRefreshMenuItems,
}: CashierContentProps) {
  if (categoriesError) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertCircle className="mx-auto text-rose-500" size={40} />
          <p className="text-sm text-rose-600 font-medium">{categoriesError}</p>
          <button
            onClick={onRetryCategories}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const specialSection = specialSections[activeItem];
  if (specialSection) {
    return <>{specialSection}</>;
  }

  if (isMenuLoading && menuItems.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-slate-500">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p>Loading menu items...</p>
        </div>
      </div>
    );
  }

  if (menuError) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertCircle
            className={`mx-auto ${
              menuErrorType === "offline" ? "text-amber-500" : "text-rose-500"
            }`}
            size={40}
          />
          <p
            className={`text-sm ${
              menuErrorType === "offline" ? "text-amber-600" : "text-rose-600"
            } font-medium`}
          >
            {menuError}
          </p>
          {isMenuCached && (
            <p className="text-xs text-slate-500">
              {menuItems.length} items available from cache
            </p>
          )}
          {!isMenuCached && (
            <button
              onClick={onRefreshMenuItems}
              disabled={isMenuRefreshing}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700 disabled:opacity-50"
            >
              {isMenuRefreshing ? "Retrying..." : "Retry"}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (menuItems.length === 0 && !isMenuLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-3">
          <ShoppingBag className="mx-auto text-slate-300" size={48} />
          <p className="text-sm font-medium text-slate-600">
            {isSearchMode ? "No results found" : "No items in this category"}
          </p>
          <p className="text-xs text-slate-500">
            {isSearchMode
              ? "Try a different search term"
              : "Try adding items or select another category"}
          </p>
        </div>
      </div>
    );
  }

  if (isBookView && !isSearchMode) {
    return <MenuBookView categories={categories} items={filteredItems} />;
  }

  return <MenuGrid items={filteredItems} />;
}
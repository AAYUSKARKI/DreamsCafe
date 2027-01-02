import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Clock,
  Receipt,
  Search as SearchIcon,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import CashierContent from "../components/cashier/layout/CashierContent";
import CashierHeader from "../components/cashier/layout/CashierHeader";
import CashierSidebarFooter from "../components/cashier/layout/CashierSidebarFooter";
import Sidebar, { type SidebarItem } from "../components/common/Sidebar";
import { CartProvider } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import {
  ALL_CATEGORIES_ID,
  useCategoryMenuItems,
} from "../hooks/useCategoryMenuItems";
import { useGlobalSearch } from "../hooks/useGlobalSearch";
import { queryKeys } from "../lib/queryClient";
import { api } from "../services/api";
import type { Category, MenuItem } from "../types";

const POS = lazy(() => import("../components/cashier/posCart/POS"));
const OrderHistory = lazy(
  () => import("../components/cashier/OrderHistory/OrderHistory")
);
const FoodDeliveryOrders = lazy(
  () => import("../components/admin/delivery/FoodDeliveryOrders")
);

const ORDER_HISTORY_ID = "order-history";
const DELIVERY_ORDERS_ID = "delivery-orders";
const MENU_SECTION = "menu";
const HISTORY_SECTION = "history";
const DELIVERY_SECTION = "delivery";

const CashierLayout = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout } = useAuth();
  const currentSection = location.pathname.split("/")[2] ?? "";
  const isMenuSection = currentSection === MENU_SECTION;
  const isHistorySection = currentSection === HISTORY_SECTION;
  const isDeliverySection = currentSection === DELIVERY_SECTION;

  const {
    data: categories = [],
    error: categoriesQueryError,
    refetch: refetchCategories,
  } = useQuery<Category[]>({
    queryKey: queryKeys.categories.active(),
    queryFn: () => api.categories.list(),
    staleTime: 30_000,
    refetchOnMount: "always",
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const searchQuery = searchParams.get("search") ?? "";
  const requestedCategoryId = searchParams.get("category") ?? "";
  const fallbackCategoryId = ALL_CATEGORIES_ID;
  const hasRequestedCategory =
    requestedCategoryId === ALL_CATEGORIES_ID ||
    categories.some((category) => category.id === requestedCategoryId);
  const activeMenuCategoryId = hasRequestedCategory
    ? requestedCategoryId
    : fallbackCategoryId;
  const isSearchMode = isMenuSection && searchQuery.trim().length > 0;
  const isBookView = isMenuSection && !isSearchMode && activeMenuCategoryId === ALL_CATEGORIES_ID;
  const activeItem = isHistorySection
    ? ORDER_HISTORY_ID
    : isDeliverySection
      ? DELIVERY_ORDERS_ID
      : isSearchMode
        ? ""
        : activeMenuCategoryId;

  useEffect(() => {
    if (!isMenuSection || categories.length === 0 || searchQuery.trim()) return;
    if (hasRequestedCategory) return;

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("category", fallbackCategoryId);
    setSearchParams(nextParams, { replace: true });
  }, [
    categories.length,
    fallbackCategoryId,
    hasRequestedCategory,
    isMenuSection,
    searchParams,
    searchQuery,
    setSearchParams,
  ]);

  const {
    items: categoryMenuItems,
    isLoading: isCategoryLoading,
    error: categoryError,
    errorType: categoryErrorType,
    isCached: isCategoryCached,
    isRefreshing: isCategoryRefreshing,
    refresh: refreshCategoryItems,
  } = useCategoryMenuItems(
    isSearchMode || !isMenuSection ? "" : activeMenuCategoryId
  );

  const {
    items: searchResults,
    isLoading: isSearchLoading,
    error: searchError,
    errorType: searchErrorType,
    isCached: isSearchCached,
  } = useGlobalSearch(searchQuery, isSearchMode);

  const categoriesError =
    categoriesQueryError instanceof Error
      ? categoriesQueryError.message
      : categoriesQueryError
        ? "Unable to load categories. Please try again."
        : null;

  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories]
  );

  const rawMenuItems = isSearchMode ? searchResults : categoryMenuItems;
  const menuItems: MenuItem[] = useMemo(
    () =>
      rawMenuItems.map((item) => {
        const category = item.categoryId
          ? categoryById.get(item.categoryId)
          : undefined;
        return category ? { ...item, category } : item;
      }),
    [categoryById, rawMenuItems]
  );

  const isMenuLoading = isSearchMode ? isSearchLoading : isCategoryLoading;
  const menuError = isSearchMode ? searchError : categoryError;
  const menuErrorType = isSearchMode ? searchErrorType : categoryErrorType;
  const isMenuCached = isSearchMode ? isSearchCached : isCategoryCached;
  const isMenuRefreshing = isSearchMode ? false : isCategoryRefreshing;
  const refreshMenuItems = isSearchMode ? () => {} : refreshCategoryItems;

  const sidebarItems: SidebarItem[] = useMemo(
    () => [
      {
        id: ALL_CATEGORIES_ID,
        label: "All",
        icon: <BookOpen size={16} />,
      },
      ...categories.map((category) => ({
        id: category.id,
        label: category.name,
        icon: <Sparkles size={16} />,
      })),
    ],
    [categories]
  );

  const pinnedItems: SidebarItem[] = useMemo(
    () => [
      {
        id: ORDER_HISTORY_ID,
        label: "Order History",
        icon: <Receipt size={16} />,
      },
      {
        id: DELIVERY_ORDERS_ID,
        label: "Delivery Orders",
        icon: <Clock size={16} />,
      },
    ],
    []
  );

  const filteredItems: MenuItem[] = useMemo(() => {
    if (import.meta.env.MODE === "development") {
      if (isSearchMode) {
        console.log(
          `[GlobalSearch] "${searchQuery}" -> ${menuItems.length} results`
        );
      } else {
        console.log(
          `[POS] Active category: ${activeItem}, Items: ${menuItems.length}`
        );
      }
    }

    return menuItems;
  }, [activeItem, isSearchMode, menuItems, searchQuery]);

  const isSpecialSection = !isMenuSection;

  const specialSections = useMemo(
    () => ({
      [ORDER_HISTORY_ID]: <OrderHistory />,
      [DELIVERY_ORDERS_ID]: <FoodDeliveryOrders />,
    }),
    []
  );

  let headerTitle = "Menu Items";
  let headerIcon = <ShoppingBag size={18} />;

  if (isSearchMode) {
    headerTitle = "Search Results";
    headerIcon = <SearchIcon size={18} />;
  } else if (isBookView) {
    headerTitle = "Full Menu";
    headerIcon = <BookOpen size={18} />;
  } else if (isHistorySection) {
    headerTitle = "Order History";
    headerIcon = <Receipt size={18} />;
  } else if (isDeliverySection) {
    headerTitle = "Delivery Orders";
    headerIcon = <Clock size={18} />;
  }

  const handleSidebarItemClick = (item: string) => {
    if (item === ORDER_HISTORY_ID) {
      navigate({
        pathname: "/cashier/history",
        search: searchParams.toString() ? `?${searchParams.toString()}` : "",
      });
      return;
    }

    if (item === DELIVERY_ORDERS_ID) {
      navigate({
        pathname: "/cashier/delivery",
        search: searchParams.toString() ? `?${searchParams.toString()}` : "",
      });
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("category", item);
    nextParams.delete("search");
    navigate({
      pathname: "/cashier/menu",
      search: `?${nextParams.toString()}`,
    });
  };

  const handleSearchChange = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      nextParams.set("search", value);
    } else {
      nextParams.delete("search");
    }

    if (!nextParams.get("category") && fallbackCategoryId) {
      nextParams.set("category", fallbackCategoryId);
    }

    navigate(
      {
        pathname: "/cashier/menu",
        search: nextParams.toString() ? `?${nextParams.toString()}` : "",
      },
      { replace: true }
    );
  };

  if (
    !currentSection ||
    (!isMenuSection && !isHistorySection && !isDeliverySection)
  ) {
    return <Navigate to="/cashier/menu" replace />;
  }

  return (
    <CartProvider>
      <div className="h-screen flex bg-linear-to-br from-amber-50 via-white to-orange-50">
        <Sidebar
          items={sidebarItems}
          pinnedItems={pinnedItems}
          activeItem={activeItem}
          onItemClick={handleSidebarItemClick}
          subtitle="Cashier Desk"
          footer={
            <CashierSidebarFooter
              userName={user?.name}
              onLogout={() => {
                logout();
                navigate("/login", { replace: true });
              }}
            />
          }
        />

        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <CashierHeader
            title={headerTitle}
            icon={headerIcon}
            showSearch={isMenuSection}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            isSpecialSection={isSpecialSection}
            isOnline={isOnline}
            isSearchMode={isSearchMode}
            isMenuCached={isMenuCached}
            isSearchCached={isSearchCached}
            isMenuRefreshing={isMenuRefreshing}
            onRefreshMenuItems={refreshMenuItems}
          />

          <main className="flex-1 p-6 overflow-y-auto">
            <Suspense
              fallback={
                <div className="h-full flex items-center justify-center text-sm text-slate-500">
                  Loading section...
                </div>
              }
            >
              <CashierContent
                categoriesError={categoriesError}
                onRetryCategories={() => void refetchCategories()}
                activeItem={activeItem}
                specialSections={specialSections}
                categories={categories}
                isBookView={isBookView}
                menuItems={menuItems}
                filteredItems={filteredItems}
                isMenuLoading={isMenuLoading}
                menuError={menuError}
                menuErrorType={menuErrorType}
                isMenuCached={isMenuCached}
                isMenuRefreshing={isMenuRefreshing}
                isSearchMode={isSearchMode}
                onRefreshMenuItems={refreshMenuItems}
              />
            </Suspense>
          </main>
        </div>

        <aside className="w-95 shrink-0 min-w-0 overflow-hidden border-l border-amber-100 bg-white/90 backdrop-blur flex flex-col">
          <Suspense
            fallback={
              <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
                Loading POS...
              </div>
            }
          >
            <POS />
          </Suspense>
        </aside>
      </div>
    </CartProvider>
  );
};

export default CashierLayout;
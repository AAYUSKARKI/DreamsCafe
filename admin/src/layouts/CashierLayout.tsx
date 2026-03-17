import {
  lazy,
  Suspense,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Clock,
  LogOut,
  Receipt,
  ShoppingBag,
  Sparkles,
  UserCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar, { type SidebarItem } from "../components/common/Sidebar";
import SearchBar from "../components/cashier/SeachBar";
import type { Category, MenuItem } from "../types";
import { api } from "../services/api";
import { CartProvider } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";

const POS = lazy(() => import("../components/cashier/posCart/POS"));
const OrderHistory = lazy(
  () => import("../components/cashier/OrderHistory/OrderHistory")
);
const MenuGrid = lazy(() => import("../components/cashier/menu/MenuGrid"));
const FoodDeliveryOrders = lazy(
  () => import("../components/admin/delivery/FoodDeliveryOrders")
);

const ORDER_HISTORY_ID = "order-history";
const DELIVERY_ORDERS_ID = "delivery-orders";

const CashierLayout = () => {
  const [activeItem, setActiveItem] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const [categoryData, menuData] = await Promise.all([
          api.categories.list(),
          api.menuItems.list({ isAvailable: true }),
        ]);
        if (!active) return;
        setCategories(categoryData);
        setMenuItems(
          menuData.map((item) => ({
            ...item,
            price: Number(item.price),
          }))
        );
        setActiveItem(categoryData[0]?.id ?? ORDER_HISTORY_ID);
      } catch (err) {
        if (!active) return;
        console.error("Failed to load cashier data", err);
        setLoadError("Unable to load menu data. Please try again.");
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const sidebarItems: SidebarItem[] = useMemo(() => {
    const categoryItems = categories.map((category) => ({
      id: category.id,
      label: category.name,
      icon: <Sparkles size={16} />,
    }));
    return categoryItems;
  }, [categories]);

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

  const deferredSearch = useDeferredValue(searchQuery);

  const filteredItems: MenuItem[] = useMemo(() => {
    const normalizedSearch = deferredSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (activeItem === ORDER_HISTORY_ID) return false;
      if (normalizedSearch) {
        return (
          item.name.toLowerCase().includes(normalizedSearch) ||
          item.description.toLowerCase().includes(normalizedSearch)
        );
      }
      return item.categoryId === activeItem;
    });
  }, [activeItem, menuItems, deferredSearch]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="h-full flex items-center justify-center text-sm text-slate-500">
          Loading menu...
        </div>
      );
    }
    if (loadError) {
      return (
        <div className="h-full flex items-center justify-center text-sm text-rose-500">
          {loadError}
        </div>
      );
    }
    if (activeItem === ORDER_HISTORY_ID) {
      return <OrderHistory />;
    }

    if (activeItem === DELIVERY_ORDERS_ID) {
      return <FoodDeliveryOrders />;
    }

    return <MenuGrid items={filteredItems} />;
  };

  const headerTitle =
    activeItem === ORDER_HISTORY_ID
      ? "Order History"
      : activeItem === DELIVERY_ORDERS_ID
        ? "Delivery Orders"
        : "Menu Items";
  const headerIcon =
    activeItem === ORDER_HISTORY_ID
      ? <Receipt size={18} />
      : activeItem === DELIVERY_ORDERS_ID
        ? <Clock size={18} />
        : <ShoppingBag size={18} />;
  const showSearch = ![ORDER_HISTORY_ID, DELIVERY_ORDERS_ID].includes(
    activeItem
  );

  return (
    <CartProvider>
      <div className="h-screen flex bg-gradient-to-br from-amber-50 via-white to-orange-50">
        <Sidebar
          items={sidebarItems}
          pinnedItems={pinnedItems}
          activeItem={activeItem}
          onItemClick={setActiveItem}
          subtitle="Cashier Desk"
          footer={
            <div className="space-y-3">
              
                <div className="flex items-center  gap-2  text-xs text-slate-600">
                <UserCircle size={16} />
                <span>{user?.name ?? "Front Desk"}</span>
              </div>
             
              
              <button
                onClick={() => {
                  logout();
                  navigate("/login", { replace: true });
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100"
              >
                <LogOut size={14} />
                Log out
              </button>
            </div>
          }
        />

        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <header className="px-6 py-4 border-b border-amber-100 bg-white/80 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
                  {headerIcon}
                  {headerTitle}
                </h1>
              </div>

              {showSearch && (
                <div className="flex items-center gap-4">
                  <div className="w-72 max-w-full">
                    <SearchBar value={searchQuery} onChange={setSearchQuery} />
                  </div>
                </div>
              )}
            </div>
          </header>

          <main className="flex-1 p-6 overflow-y-auto">
            <Suspense
              fallback={
                <div className="h-full flex items-center justify-center text-sm text-slate-500">
                  Loading section...
                </div>
              }
            >
              {renderContent()}
            </Suspense>
          </main>
        </div>

        <aside className="w-[380px] border-l border-amber-100 bg-white/90 backdrop-blur flex flex-col">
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

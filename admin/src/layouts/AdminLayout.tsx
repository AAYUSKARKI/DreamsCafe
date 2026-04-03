import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  MenuSquare,
  PackageSearch,
  Users,
  X,
} from "lucide-react";
import Sidebar, { type SidebarItem } from "../components/common/Sidebar";
import SystemHealthSidebar from "../components/admin/system/SystemHealthSidebar";
import LogoutLoader from "../components/common/LogoutLoader";
import StatePanel from "../components/common/StatePanel";
import { useAuth } from "../contexts/AuthContext";

const DashboardOverview = lazy(
  () => import("../components/admin/dashboard/DashboardOverview")
);
const FoodDeliveryOrders = lazy(
  () => import("../components/admin/delivery/FoodDeliveryOrders")
);
const MenuManagement = lazy(
  () => import("../components/admin/menu/MenuManagement")
);
const OrderHistory = lazy(
  () => import("../components/admin/orders/OrderHistory")
);
const ReportsAndAnalytics = lazy(
  () => import("../components/admin/reports/ReportsAndAnalytics")
);
const UserManagement = lazy(
  () => import("../components/admin/users/UserManagement")
);

const adminSections = {
  dashboard: DashboardOverview,
  delivery: FoodDeliveryOrders,
  menu: MenuManagement,
  history: OrderHistory,
  reports: ReportsAndAnalytics,
  users: UserManagement,
} as const;

type AdminSection = keyof typeof adminSections;

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isLoggingOut } = useAuth();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const currentSection = location.pathname.split("/")[2] ?? "";

  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const adminMenuItems: SidebarItem[] = useMemo(
    () => [
      {
        id: "dashboard",
        label: "Dashboard",
        icon: <LayoutDashboard size={18} />,
      },
      {
        id: "delivery",
        label: "Delivery Orders",
        icon: <PackageSearch size={18} />,
      },
      {
        id: "menu",
        label: "Menu Management",
        icon: <MenuSquare size={18} />,
      },
      {
        id: "history",
        label: "Order History",
        icon: <ClipboardList size={18} />,
      },
      {
        id: "reports",
        label: "Reports",
        icon: <BarChart3 size={18} />,
      },
      {
        id: "users",
        label: "User Management",
        icon: <Users size={18} />,
      },
    ],
    []
  );

  if (!currentSection) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (!(currentSection in adminSections)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const activeItem = currentSection as AdminSection;
  const ActiveSection = adminSections[activeItem] ?? DashboardOverview;
  const activeLabel =
    adminMenuItems.find((item) => item.id === activeItem)?.label ?? "Admin";
  const sidebarFooter = (
    <div className="flex items-center justify-between gap-3 text-xs text-slate-600">
      <div className="min-w-0">
        <p className="truncate font-semibold text-slate-800">
          {user?.name ?? "Cafe Admin"}
        </p>
        <p className="truncate text-[11px] text-slate-500">
          {user?.email ?? "admin@dreamscafe.com"}
        </p>
      </div>
      <button
        onClick={() => void handleLogout()}
        disabled={isLoggingOut}
        className="shrink-0 rounded-lg border border-slate-200 p-2 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
        aria-label="Log out"
      >
        <LogOut size={14} />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-slate-50 text-slate-900 lg:h-screen lg:overflow-hidden">
      {isLoggingOut ? <LogoutLoader message="Signing you out..." /> : null}
      <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row">
        <div className="hidden border-r border-slate-200 lg:flex">
          <Sidebar
            items={adminMenuItems}
            activeItem={activeItem}
            onItemClick={(item) => navigate(`/admin/${item}`)}
            subtitle="Admin Console"
            bottomContent={<SystemHealthSidebar />}
            footer={sidebarFooter}
          />
        </div>

        <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Admin Console
              </p>
              <p className="truncate text-sm font-semibold text-slate-900">
                {activeLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 shadow-sm"
              aria-label="Open admin navigation"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>

        {isMobileSidebarOpen ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
              onClick={() => setIsMobileSidebarOpen(false)}
              aria-label="Close admin navigation"
            />
            <div className="absolute inset-y-0 left-0 flex max-w-[calc(100vw-2.5rem)]">
              <Sidebar
                items={adminMenuItems}
                activeItem={activeItem}
                onItemClick={(item) => navigate(`/admin/${item}`)}
                subtitle="Admin Console"
                bottomContent={<SystemHealthSidebar />}
                footer={sidebarFooter}
                className="w-[18.5rem] shadow-2xl"
              />
            </div>
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="absolute right-4 top-4 rounded-full bg-white p-2 text-slate-700 shadow-lg"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col lg:min-h-0">
          <main className="flex-1 px-4 py-4 sm:px-6 sm:py-6 lg:min-h-0 lg:overflow-hidden lg:px-6 lg:py-6">
            <div className="h-full overflow-y-auto">
              <Suspense
                fallback={
                  <div className="mx-auto max-w-md">
                    <StatePanel title="Loading section..." tone="loading" />
                  </div>
                }
              >
                <ActiveSection />
              </Suspense>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;

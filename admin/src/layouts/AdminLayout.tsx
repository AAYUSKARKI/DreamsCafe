import { lazy, Suspense, useMemo } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MenuSquare,
  PackageSearch,
  Users,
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
  const currentSection = location.pathname.split("/")[2] ?? "";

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

  return (
    <div className="h-screen bg-gradient-to-br from-amber-50 via-white to-slate-50 text-slate-900 flex">
      {isLoggingOut ? <LogoutLoader message="Signing you out..." /> : null}
      <Sidebar
        items={adminMenuItems}
        activeItem={activeItem}
        onItemClick={(item) => navigate(`/admin/${item}`)}
        subtitle="Admin Console"
        bottomContent={<SystemHealthSidebar />}
        footer={
          <div className="flex items-center justify-between text-xs text-slate-600">
            <div>
              <p className="font-semibold text-slate-800">
                {user?.name ?? "Cafe Admin"}
              </p>
              <p className="text-[11px] text-slate-500">
                {user?.email ?? "admin@dreamscafe.com"}
              </p>
            </div>
            <button
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
              aria-label="Log out"
            >
              <LogOut size={14} />
            </button>
          </div>
        }
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        <main className="flex-1 min-h-0 px-6 py-6">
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
  );
};

export default AdminLayout;

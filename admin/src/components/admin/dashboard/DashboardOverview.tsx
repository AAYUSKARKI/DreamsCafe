import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  CircleDollarSign,
  ClipboardList,
  TrendingUp,
} from "lucide-react";
import { api } from "../../../services/api";
import type { OrderStats } from "../../../types/api";
import OrdersByStatusCard from "./OrdersByStatusCard";
import PaymentMixCard from "./PaymentMixCard";
import RevenueTrendCard from "./RevenueTrendCard";
import StatCard from "./StatCard";
import TopItemsCard from "./TopItemsCard";
import { buildTrendPoints, formatCount, formatMoney } from "./dashboardUtils";

export default function DashboardOverview() {
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setError(null);
    api.orders
      .getStats()
      .then((data) => {
        if (!active) return;
        setStats(data);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load dashboard stats", err);
        setError("Unable to load dashboard data.");
      });
    return () => {
      active = false;
    };
  }, []);

  const trendPoints = useMemo(
    () => (stats ? buildTrendPoints(stats) : []),
    [stats]
  );

  if (!stats) {
    return (
      <div className="grid gap-4">
        {error ? (
          <div className="h-28 bg-white rounded-2xl border border-rose-200 flex items-center justify-center text-sm text-rose-500">
            {error}
          </div>
        ) : (
          <>
            <div className="h-28 bg-white/70 rounded-2xl border border-slate-200 animate-pulse" />
            <div className="h-64 bg-white/70 rounded-2xl border border-slate-200 animate-pulse" />
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatMoney(stats.totalRevenue)}
          subtitle="All channels combined"
          icon={<CircleDollarSign size={18} />}
        />
        <StatCard
          title="Orders Today"
          value={formatCount(stats.ordersToday)}
          subtitle={`${formatCount(stats.ordersThisWeek)} orders this week`}
          icon={<ClipboardList size={18} />}
        />
        <StatCard
          title="Avg Order Value"
          value={formatMoney(stats.averageOrderValue)}
          subtitle="Across last 30 days"
          icon={<TrendingUp size={18} />}
        />
        <StatCard
          title="Cancellation Rate"
          value={`${stats.cancellationRate}%`}
          subtitle="Monitored daily"
          icon={<BadgeCheck size={18} />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <RevenueTrendCard
          trendPoints={trendPoints}
          revenueToday={stats.revenueToday}
          revenueThisMonth={stats.revenueThisMonth}
          revenueThisWeek={stats.revenueThisWeek}
          formatMoney={formatMoney}
        />
        <PaymentMixCard
          byPaymentMethod={stats.byPaymentMethod}
          byPaymentStatus={stats.byPaymentStatus}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <OrdersByStatusCard
          byStatus={stats.byStatus}
          totalOrders={stats.totalOrders}
        />
        <TopItemsCard items={stats.topItems} formatMoney={formatMoney} />
      </div>
    </div>
  );
}

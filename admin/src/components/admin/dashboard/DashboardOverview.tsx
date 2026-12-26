import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  CircleDollarSign,
  ClipboardList,
  TrendingUp,
} from "lucide-react";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";
import StatePanel from "../../common/StatePanel";
import OrdersByStatusCard from "./OrdersByStatusCard";
import PaymentMixCard from "./PaymentMixCard";
import RevenueTrendCard from "./RevenueTrendCard";
import StatCard from "./StatCard";
import TopItemsCard from "./TopItemsCard";
import { buildTrendPoints, formatCount, formatMoney } from "./dashboardUtils";

export default function DashboardOverview() {
  const {
    data: stats,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.orderStats.detail(30),
    queryFn: () => api.orders.getStats(30),
    staleTime: 60_000,
  });

  const trendPoints = useMemo(
    () => (stats ? buildTrendPoints(stats) : []),
    [stats]
  );

  if (isLoading && !stats) {
    return (
      <div className="grid gap-4">
        <div className="h-28 bg-white/70 rounded-2xl border border-slate-200 animate-pulse" />
        <div className="h-64 bg-white/70 rounded-2xl border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!stats) {
    return (
      <StatePanel
        title={(error instanceof Error ? error.message : null) ?? "Unable to load dashboard data."}
        tone="error"
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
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
          trendChangePercent={stats.trendChangePercent}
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

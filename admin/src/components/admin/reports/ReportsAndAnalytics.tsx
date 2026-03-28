import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";
import type { OrderStats } from "../../../types/api";
import { getErrorMessage } from "../../../utils/errorHandler";
import BusinessInsightsCard from "./BusinessInsightsCard";
import DailyTrendChart from "./DailyTrendChart";
import OperationsHealthCard from "./OperationsHealthCard";
import PaymentDistributionCard from "./PaymentDistributionCard";
import PageHeader from "../../common/PageHeader";
import ReportSummaryCard from "./ReportSummaryCard";
import StatePanel from "../../common/StatePanel";
import TopProductsCard from "./TopProductsCard";
import {
  REPORT_PERIOD_MAP,
  bucketTrend,
  formatCount,
  formatMoney,
  formatPercent,
  formatShortDate,
  getShare,
  type ReportPeriod,
} from "./reportsUtils";

export default function ReportsAndAnalytics() {
  const [period, setPeriod] = useState<ReportPeriod>("monthly");

  const {
    data: stats,
    isLoading,
    error,
    refetch,
  } = useQuery<OrderStats>({
    queryKey: queryKeys.orderStats.detail(REPORT_PERIOD_MAP[period].days),
    queryFn: () => api.orders.getStats(REPORT_PERIOD_MAP[period].days),
    staleTime: 60_000,
  });

  const reportModel = useMemo(() => {
    if (!stats) return null;

    const trendWindow = stats.revenueTrend.slice(-REPORT_PERIOD_MAP[period].days);
    const selectedTrend = trendWindow.length > 0 ? trendWindow : stats.revenueTrend;
    const selectedRevenue = selectedTrend.reduce(
      (sum, point) => sum + Number(point.revenue),
      0
    );
    const selectedOrders = selectedTrend.reduce(
      (sum, point) => sum + point.orders,
      0
    );
    const averageOrderValue =
      selectedOrders > 0
        ? selectedRevenue / selectedOrders
        : Number(stats.averageOrderValue);
    const paidCount = stats.byPaymentStatus.PAID ?? 0;
    const unpaidCount = stats.byPaymentStatus.UNPAID ?? 0;
    const completedOrders = stats.byStatus.COMPLETED ?? 0;
    const cancelledOrders = stats.byStatus.CANCELLED ?? 0;
    const openOrders = Math.max(
      stats.totalOrders - completedOrders - cancelledOrders,
      0
    );
    const collectionRate = getShare(paidCount, Math.max(stats.totalOrders, 1));
    const completionRate = getShare(
      completedOrders,
      Math.max(stats.totalOrders, 1)
    );
    const cashShare = getShare(
      stats.byPaymentMethod.CASH ?? 0,
      Math.max(stats.totalOrders, 1)
    );
    const digitalShare = 100 - cashShare;
    const estimatedUnpaidExposure = unpaidCount * averageOrderValue;
    const bestSalesDay = selectedTrend.reduce((best, point) =>
      Number(point.revenue) > Number(best.revenue) ? point : best
    );
    const busiestDay = selectedTrend.reduce((best, point) =>
      point.orders > best.orders ? point : best
    );
    const leadItem = stats.topItems[0];
    const leadItemShare = leadItem
      ? getShare(Number(leadItem.totalRevenue), Math.max(selectedRevenue, 1))
      : 0;
    const chartTrend =
      selectedTrend.length > 60 ? bucketTrend(selectedTrend, 12) : bucketTrend(selectedTrend, 31);

    const insights = [
      {
        tone: collectionRate >= 80 ? "good" : "watch",
        title: "Collection discipline",
        description:
          unpaidCount === 0
            ? "Every order in this window is settled. Collection leakage is currently under control."
            : `${formatCount(unpaidCount)} unpaid orders are still open, representing an estimated ${formatMoney(
                estimatedUnpaidExposure
              )} waiting to be collected.`,
      },
      {
        tone: completionRate >= 80 ? "good" : "watch",
        title: "Operational throughput",
        description: `${formatPercent(completionRate)} of orders are completed, with ${formatCount(
          openOrders
        )} still moving through the pipeline and ${formatPercent(
          stats.cancellationRate
        )} cancellations.`,
      },
      {
        tone: cashShare > 60 ? "opportunity" : "good",
        title: "Payment mix",
        description: `Cash accounts for ${formatPercent(
          cashShare
        )} of orders while digital methods contribute ${formatPercent(
          digitalShare
        )}. This is useful for planning cashier load and digital adoption.`,
      },
      {
        tone: leadItem ? "opportunity" : "good",
        title: "Menu leadership",
        description: leadItem
          ? `${leadItem.name} leads the menu with ${formatMoney(
              leadItem.totalRevenue
            )} revenue, contributing ${formatPercent(
              leadItemShare
            )} of the selected window.`
          : "Top-item contribution will appear here once product sales data is available.",
      },
    ] as const;

    return {
      selectedRevenue,
      selectedOrders,
      averageOrderValue,
      collectionRate,
      completionRate,
      openOrders,
      bestSalesDay,
      busiestDay,
      chartTrend,
      isBucketed: selectedTrend.length > 60,
      insights,
    };
  }, [period, stats]);

  const handleExport = () => {
    if (!stats || !reportModel) return;

    const csvRows: string[] = [];
    const addRow = (values: Array<string | number>) => {
      const escaped = values.map((value) => {
        const text = String(value ?? "");
        if (text.includes(",") || text.includes("\"") || text.includes("\n")) {
          return `"${text.replace(/"/g, "\"\"")}"`;
        }
        return text;
      });
      csvRows.push(escaped.join(","));
    };

    addRow(["Report Period", REPORT_PERIOD_MAP[period].label]);
    addRow(["Selected Revenue", reportModel.selectedRevenue]);
    addRow(["Selected Orders", reportModel.selectedOrders]);
    addRow(["Average Order Value", reportModel.averageOrderValue.toFixed(2)]);
    addRow(["Collection Rate", reportModel.collectionRate.toFixed(1)]);
    addRow(["Completion Rate", reportModel.completionRate.toFixed(1)]);
    addRow([]);

    addRow(["Timeline Summary"]);
    addRow(["Revenue Today", stats.revenueToday]);
    addRow(["Revenue This Week", stats.revenueThisWeek]);
    addRow(["Revenue This Month", stats.revenueThisMonth]);
    addRow(["Orders Today", stats.ordersToday]);
    addRow(["Orders This Week", stats.ordersThisWeek]);
    addRow(["Orders This Month", stats.ordersThisMonth]);
    addRow([]);

    addRow(["Payment Method", "Count"]);
    Object.entries(stats.byPaymentMethod).forEach(([method, count]) => {
      addRow([method, count]);
    });
    addRow([]);

    addRow(["Payment Status", "Count"]);
    Object.entries(stats.byPaymentStatus).forEach(([status, count]) => {
      addRow([status, count]);
    });
    addRow([]);

    addRow(["Order Status", "Count"]);
    Object.entries(stats.byStatus).forEach(([status, count]) => {
      addRow([status, count]);
    });
    addRow([]);

    addRow(["Top Items"]);
    addRow(["Name", "Quantity", "Revenue"]);
    stats.topItems.forEach((item) => {
      addRow([item.name, item.totalQuantity, item.totalRevenue]);
    });

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dreams-cafe-report-${period}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading && !stats) {
    return <StatePanel title="Loading report..." tone="loading" />;
  }

  if (!stats || !reportModel) {
    return (
      <StatePanel
        title={error ? getErrorMessage(error) : "Unable to load report data."}
        tone="error"
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="A business-first view of revenue, collections, operations, and product performance."
        actions={
          <button
            onClick={handleExport}
            className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 flex items-center gap-2"
          >
            <Download size={16} />
            Export Report
          </button>
        }
      />

      <ReportSummaryCard
        period={period}
        periodMap={REPORT_PERIOD_MAP}
        periodLabel={REPORT_PERIOD_MAP[period].label}
        selectedRevenue={formatMoney(reportModel.selectedRevenue)}
        selectedOrders={formatCount(reportModel.selectedOrders)}
        averageOrderValue={formatMoney(reportModel.averageOrderValue)}
        highlights={[
          {
            label: "Today",
            value: formatMoney(stats.revenueToday),
            hint: `${formatCount(stats.ordersToday)} orders today`,
          },
          {
            label: "This Week",
            value: formatMoney(stats.revenueThisWeek),
            hint: `${formatCount(stats.ordersThisWeek)} orders this week`,
          },
          {
            label: "This Month",
            value: formatMoney(stats.revenueThisMonth),
            hint: `${formatCount(stats.ordersThisMonth)} orders this month`,
          },
          {
            label: "Collection Rate",
            value: formatPercent(reportModel.collectionRate),
            hint: "Share of orders already paid",
          },
        ]}
        benchmarks={[
          {
            label: "Completion Rate",
            value: formatPercent(reportModel.completionRate),
          },
          {
            label: "Open Orders",
            value: formatCount(reportModel.openOrders),
          },
          {
            label: "Best Sales Day",
            value: `${formatShortDate(reportModel.bestSalesDay.date)} • ${formatMoney(
              reportModel.bestSalesDay.revenue
            )}`,
          },
          {
            label: "Busiest Day",
            value: `${formatShortDate(reportModel.busiestDay.date)} • ${formatCount(
              reportModel.busiestDay.orders
            )} orders`,
          },
        ]}
        onPeriodChange={setPeriod}
      />

      <div className="grid gap-6 xl:grid-cols-[1.75fr_1fr]">
        <DailyTrendChart
          trend={reportModel.chartTrend}
          periodLabel={REPORT_PERIOD_MAP[period].label}
          isBucketed={reportModel.isBucketed}
        />
        <PaymentDistributionCard
          byPaymentMethod={stats.byPaymentMethod}
          byPaymentStatus={stats.byPaymentStatus}
          totalOrders={stats.totalOrders}
          averageOrderValue={String(reportModel.averageOrderValue)}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr_1fr]">
        <OperationsHealthCard
          byStatus={stats.byStatus}
          totalOrders={stats.totalOrders}
          cancellationRate={stats.cancellationRate}
        />
        <TopProductsCard
          items={stats.topItems}
          totalRevenue={reportModel.selectedRevenue}
        />
        <BusinessInsightsCard insights={[...reportModel.insights]} />
      </div>
    </div>
  );
}

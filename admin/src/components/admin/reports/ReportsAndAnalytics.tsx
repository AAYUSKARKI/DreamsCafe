import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";
import type { OrderSource, OrderStats } from "../../../types/api";
import { getErrorMessage } from "../../../utils/errorHandler";
import { createLogger } from "../../../utils/logger";
import DailyTrendChart from "./DailyTrendChart";
import PaymentDistributionCard from "./PaymentDistributionCard";
import PageHeader from "../../common/PageHeader";
import ReportSummaryCard from "./ReportSummaryCard";
import StatePanel from "../../common/StatePanel";
import TopProductsCard from "./TopProductsCard";
import type { ReportPeriod, ReportPeriodMap } from "./reportsUtils";

const logger = createLogger("reports");

export default function ReportsAndAnalytics() {
  const [period, setPeriod] = useState<ReportPeriod>("weekly");

  const periodMap = useMemo<ReportPeriodMap>(
    () => ({
      weekly: { label: "Weekly", days: 7 },
      monthly: { label: "Monthly", days: 30 },
      yearly: { label: "Yearly", days: 365 },
    }),
    []
  );

  const {
    data: stats,
    isLoading,
    error: statsError,
    refetch: refetchStats,
  } = useQuery<OrderStats>({
    queryKey: queryKeys.orderStats.detail(periodMap[period].days),
    queryFn: () => api.orders.getStats(periodMap[period].days),
    staleTime: 60_000,
  });

  const {
    data: sourceSummary = { pos: 0, delivery: 0 },
    error: sourceSummaryError,
    refetch: refetchSourceSummary,
  } = useQuery({
    queryKey: queryKeys.reports.sourceSummary(periodMap[period].days),
    staleTime: 60_000,
    queryFn: async () => {
      const to = new Date();
      const from = new Date();
      from.setDate(from.getDate() - (periodMap[period].days - 1));
      from.setHours(0, 0, 0, 0); // include the whole first day

      // Only the totals are needed, so fetch one row per source
      const countBySource = async (source: OrderSource) => {
        const { meta } = await api.orders.list({
          from: from.toISOString(),
          to: to.toISOString(),
          source,
          paymentStatus: "PAID", // same orders the revenue figures count
          page: 1,
          limit: 1,
        });
        return meta.total;
      };

      const [pos, delivery] = await Promise.all([
        countBySource("POS"),
        countBySource("DELIVERY"),
      ]);

      return { pos, delivery };
    },
  });

  const error = useMemo(() => {
    if (statsError) {
      return getErrorMessage(statsError);
    }
    if (sourceSummaryError) {
      logger.error("Failed to load order source summary", {
        err: sourceSummaryError,
        period,
      });
      return getErrorMessage(sourceSummaryError);
    }
    return null;
  }, [period, sourceSummaryError, statsError]);

  const summary = useMemo(() => {
    if (!stats) return null;
    const days = periodMap[period].days;
    const points = stats.revenueTrend.slice(-days);
    const revenue = points.reduce((sum, point) => sum + Number(point.revenue), 0);
    const orders = points.reduce((sum, point) => sum + point.orders, 0);
    const avgOrder = orders ? revenue / orders : 0;
    return {
      revenue,
      orders,
      avgOrder,
      label: periodMap[period].label,
    };
  }, [stats, period, periodMap]);

  const weekTrend = useMemo(() => {
    if (!stats) return [];
    return stats.revenueTrend.slice(-7);
  }, [stats]);

  const maxRevenue = useMemo(() => {
    if (weekTrend.length === 0) return 1;
    return Math.max(...weekTrend.map((point) => Number(point.revenue)), 1);
  }, [weekTrend]);

  const maxOrders = useMemo(() => {
    if (weekTrend.length === 0) return 1;
    return Math.max(...weekTrend.map((point) => point.orders), 1);
  }, [weekTrend]);

  const handleExport = () => {
    if (!stats || !summary) return;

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

    addRow(["Report Period", summary.label]);
    addRow(["Revenue", summary.revenue]);
    addRow(["Orders", summary.orders]);
    addRow(["Average Order", summary.avgOrder.toFixed(2)]);
    addRow(["POS Orders", sourceSummary.pos]);
    addRow(["Delivery Orders", sourceSummary.delivery]);
    addRow([]);

    addRow(["Payment Method", "Count"]);
    Object.entries(stats.byPaymentMethod).forEach(([method, count]) => {
      addRow([method, count]);
    });
    addRow([]);

    addRow(["Top Products", "Quantity", "Revenue"]);
    stats.topItems.forEach((item) => {
      addRow([item.name, item.totalQuantity, item.totalRevenue]);
    });
    addRow([]);

    addRow([`Daily Trend (Last ${periodMap[period].days} Days)`]);
    addRow(["Date", "Orders", "Revenue"]);
    stats.revenueTrend.forEach((point) => {
      addRow([point.date, point.orders, point.revenue]);
    });

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dreams-cafe-report-${summary.label.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading && !stats) {
    return (
      <StatePanel title="Loading report..." />
    );
  }

  if (!stats) {
    return (
      <StatePanel
        title={error ?? "Unable to load report data."}
        tone="error"
        actionLabel="Retry"
        onAction={() => {
          void refetchStats();
          void refetchSourceSummary();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Export insights and profitability trends."
        actions={
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm flex items-center gap-2"
          >
            <Download size={16} />
            Export Report
          </button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <ReportSummaryCard
          period={period}
          periodMap={periodMap}
          summary={summary}
          sourceSummary={sourceSummary}
          onPeriodChange={setPeriod}
        />
        <PaymentDistributionCard byPaymentMethod={stats.byPaymentMethod} />
        <TopProductsCard items={stats.topItems} />
      </div>

      <DailyTrendChart
        weekTrend={weekTrend}
        maxRevenue={maxRevenue}
        maxOrders={maxOrders}
      />
    </div>
  );
}
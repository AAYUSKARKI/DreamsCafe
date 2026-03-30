import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { queryKeys } from "../../../lib/queryClient";
import { api } from "../../../services/api";
import type { OrderStats } from "../../../types/api";
import { getErrorMessage } from "../../../utils/errorHandler";
import {
  notifyError,
  notifySuccess,
} from "../../../utils/notificationHandler";
import PageHeader from "../../common/PageHeader";
import StatePanel from "../../common/StatePanel";
import BusinessInsightsCard from "./BusinessInsightsCard";
import DailyTrendChart from "./DailyTrendChart";
import { exportReportPdf } from "./exportReportPdf";
import OperationsHealthCard from "./OperationsHealthCard";
import PaymentDistributionCard from "./PaymentDistributionCard";
import ReportSummaryCard from "./ReportSummaryCard";
import TopProductsCard from "./TopProductsCard";
import {
  REPORT_PERIOD_MAP,
  buildReportModel,
  formatCount,
  formatMoney,
  formatPercent,
  formatShortDate,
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
    return buildReportModel(stats, period);
  }, [period, stats]);

  const handleExport = () => {
    if (!stats || !reportModel) return;

    try {
      exportReportPdf({ period, stats, reportModel });
      notifySuccess("PDF report downloaded successfully.");
    } catch (exportError) {
      notifyError("Unable to export the PDF report.");
      console.error(exportError);
    }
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
            className="flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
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
            value: `${formatShortDate(reportModel.bestSalesDay.date)} - ${formatMoney(
              reportModel.bestSalesDay.revenue
            )}`,
          },
          {
            label: "Busiest Day",
            value: `${formatShortDate(reportModel.busiestDay.date)} - ${formatCount(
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

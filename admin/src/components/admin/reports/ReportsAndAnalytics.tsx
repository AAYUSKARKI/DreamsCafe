import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { api } from "../../../services/api";
import type { OrderSource, OrderStats } from "../../../types/api";
import DailyTrendChart from "./DailyTrendChart";
import PaymentDistributionCard from "./PaymentDistributionCard";
import ReportSummaryCard from "./ReportSummaryCard";
import TopProductsCard from "./TopProductsCard";
import type { ReportPeriod, ReportPeriodMap } from "./reportsUtils";

export default function ReportsAndAnalytics() {
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [period, setPeriod] = useState<ReportPeriod>("weekly");
  const [sourceSummary, setSourceSummary] = useState({
    pos: 0,
    delivery: 0,
  });
  const [error, setError] = useState<string | null>(null);

  const periodMap = useMemo<ReportPeriodMap>(
    () => ({
      weekly: { label: "Weekly", days: 7 },
      monthly: { label: "Monthly", days: 30 },
      yearly: { label: "Yearly", days: 365 },
    }),
    []
  );

  useEffect(() => {
    let active = true;
    setError(null);
    api.orders
      .getStats(periodMap[period].days)
      .then((data) => {
        if (!active) return;
        setStats(data);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load report stats", err);
        setError("Unable to load report data.");
      });
    return () => {
      active = false;
    };
  }, [period, periodMap]);

  useEffect(() => {
    let active = true;
    const now = new Date();
    const from = new Date();
    from.setDate(now.getDate() - (periodMap[period].days - 1));

    api.orders
      .list({
        from: from.toISOString(),
        to: now.toISOString(),
        limit: 200,
        page: 1,
      })
      .then((response) => {
        if (!active) return;
        const counts = { pos: 0, delivery: 0 };
        response.data.forEach((order) => {
          const source =
            order.source ??
            (order.address ? ("DELIVERY" as OrderSource) : "POS");
          if (source === "POS") {
            counts.pos += 1;
          } else {
            counts.delivery += 1;
          }
        });
        setSourceSummary(counts);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load order source summary", err);
      });
    return () => {
      active = false;
    };
  }, [period, periodMap]);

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
          return `"${text.replace(/\"/g, "\"\"")}"`;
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

    addRow(["Daily Trend (Last 7 Days)"]);
    addRow(["Date", "Orders", "Revenue"]);
    weekTrend.forEach((point) => {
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

  if (!stats) {
    return (
      <div className="h-64 rounded-2xl border border-slate-200 bg-white/70 flex items-center justify-center text-sm text-slate-500">
        {error ?? "Loading report..."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Reports & Analytics
          </h2>
          <p className="text-sm text-slate-500">
            Export insights and profitability trends.
          </p>
        </div>
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm flex items-center gap-2"
        >
          <Download size={16} />
          Export Report
        </button>
      </div>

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

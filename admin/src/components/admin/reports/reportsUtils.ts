import type {
  OrderStats,
  OrderStatsTrendPoint,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "../../../types/api";

export const REPORT_PERIOD_MAP = {
  weekly: { label: "Weekly", days: 7 },
  monthly: { label: "Monthly", days: 30 },
  yearly: { label: "Yearly", days: 365 },
} as const;

export type ReportPeriod = keyof typeof REPORT_PERIOD_MAP;
export type ReportPeriodMap = typeof REPORT_PERIOD_MAP;
export type ReportInsightTone = "good" | "watch" | "opportunity";

export interface ReportInsight {
  tone: ReportInsightTone;
  title: string;
  description: string;
}

export interface ReportChartPoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface ReportModel {
  selectedRevenue: number;
  selectedOrders: number;
  averageOrderValue: number;
  collectionRate: number;
  completionRate: number;
  openOrders: number;
  bestSalesDay: ReportChartPoint;
  busiestDay: ReportChartPoint;
  chartTrend: ReportChartPoint[];
  isBucketed: boolean;
  insights: ReportInsight[];
}

export const formatMoney = (value: string | number) =>
  `NPR ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const formatCount = (value: number) => value.toLocaleString("en-US");

export const formatPercent = (value: number) =>
  `${value.toLocaleString("en-US", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 1,
  })}%`;

export const humanizeLabel = (value: string) =>
  value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export const formatShortDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Kathmandu",
  });

export const formatLongDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Kathmandu",
  });

export const formatReportTimestamp = (value: Date) =>
  value.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kathmandu",
  });

export const getShare = (count: number, total: number) =>
  total > 0 ? (count / total) * 100 : 0;

export const bucketTrend = (
  points: Array<OrderStatsTrendPoint | ReportChartPoint>,
  bucketCount = 12
): ReportChartPoint[] => {
  if (points.length <= bucketCount) {
    return points.map((point) => ({
      date: point.date,
      revenue: Number(point.revenue),
      orders: point.orders,
    }));
  }

  const bucketSize = Math.ceil(points.length / bucketCount);
  const buckets: ReportChartPoint[] = [];

  for (let index = 0; index < points.length; index += bucketSize) {
    const slice = points.slice(index, index + bucketSize);
    const lastPoint = slice[slice.length - 1];
    buckets.push({
      date: lastPoint.date,
      revenue: slice.reduce((sum, point) => sum + Number(point.revenue), 0),
      orders: slice.reduce((sum, point) => sum + point.orders, 0),
    });
  }

  return buckets;
};

const toChartPoint = (point: OrderStatsTrendPoint): ReportChartPoint => ({
  date: point.date,
  revenue: Number(point.revenue),
  orders: point.orders,
});

export const buildReportModel = (
  stats: OrderStats,
  period: ReportPeriod
): ReportModel => {
  const trendWindow = stats.revenueTrend
    .slice(-REPORT_PERIOD_MAP[period].days)
    .map(toChartPoint);
  const selectedTrend =
    trendWindow.length > 0
      ? trendWindow
      : stats.revenueTrend.map(toChartPoint);
  const safeTrend =
    selectedTrend.length > 0
      ? selectedTrend
      : [{ date: new Date().toISOString(), revenue: 0, orders: 0 }];
  const selectedRevenue = safeTrend.reduce(
    (sum, point) => sum + point.revenue,
    0
  );
  const selectedOrders = safeTrend.reduce((sum, point) => sum + point.orders, 0);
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
  const completionRate = getShare(completedOrders, Math.max(stats.totalOrders, 1));
  const cashShare = getShare(
    stats.byPaymentMethod.CASH ?? 0,
    Math.max(stats.totalOrders, 1)
  );
  const digitalShare = 100 - cashShare;
  const estimatedUnpaidExposure = unpaidCount * averageOrderValue;
  const bestSalesDay = safeTrend.reduce((best, point) =>
    point.revenue > best.revenue ? point : best
  );
  const busiestDay = safeTrend.reduce((best, point) =>
    point.orders > best.orders ? point : best
  );
  const leadItem = stats.topItems[0];
  const leadItemShare = leadItem
    ? getShare(Number(leadItem.totalRevenue), Math.max(selectedRevenue, 1))
    : 0;
  const chartTrend =
    safeTrend.length > 60 ? bucketTrend(safeTrend, 12) : bucketTrend(safeTrend, 31);

  const insights: ReportInsight[] = [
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
  ];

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
    isBucketed: safeTrend.length > 60,
    insights,
  };
};

export const paymentMethodStyles: Record<
  PaymentMethod,
  { barClass: string; chipClass: string }
> = {
  CASH: {
    barClass: "bg-amber-500",
    chipClass: "bg-amber-100 text-amber-800",
  },
  KHALTI: {
    barClass: "bg-indigo-500",
    chipClass: "bg-indigo-100 text-indigo-800",
  },
  ESEWA: {
    barClass: "bg-emerald-500",
    chipClass: "bg-emerald-100 text-emerald-800",
  },
  FONEPAY: {
    barClass: "bg-sky-500",
    chipClass: "bg-sky-100 text-sky-800",
  },
};

export const paymentStatusStyles: Record<
  PaymentStatus,
  { barClass: string; chipClass: string }
> = {
  PAID: {
    barClass: "bg-emerald-500",
    chipClass: "bg-emerald-100 text-emerald-800",
  },
  UNPAID: {
    barClass: "bg-amber-500",
    chipClass: "bg-amber-100 text-amber-800",
  },
  REFUNDED: {
    barClass: "bg-rose-500",
    chipClass: "bg-rose-100 text-rose-800",
  },
};

export const orderStatusStyles: Record<
  OrderStatus,
  { barClass: string; chipClass: string }
> = {
  PENDING: {
    barClass: "bg-amber-500",
    chipClass: "bg-amber-100 text-amber-800",
  },
  CONFIRMED: {
    barClass: "bg-sky-500",
    chipClass: "bg-sky-100 text-sky-800",
  },
  PREPARING: {
    barClass: "bg-violet-500",
    chipClass: "bg-violet-100 text-violet-800",
  },
  ON_THE_WAY: {
    barClass: "bg-indigo-500",
    chipClass: "bg-indigo-100 text-indigo-800",
  },
  COMPLETED: {
    barClass: "bg-emerald-500",
    chipClass: "bg-emerald-100 text-emerald-800",
  },
  CANCELLED: {
    barClass: "bg-rose-500",
    chipClass: "bg-rose-100 text-rose-800",
  },
};

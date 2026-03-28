import type {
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

export const formatMoney = (value: string | number) =>
  `NPR ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const formatCount = (value: number) =>
  value.toLocaleString("en-US");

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

export const getShare = (count: number, total: number) =>
  total > 0 ? (count / total) * 100 : 0;

export const bucketTrend = (
  points: OrderStatsTrendPoint[],
  bucketCount = 12
) => {
  if (points.length <= bucketCount) {
    return points.map((point) => ({
      date: point.date,
      revenue: Number(point.revenue),
      orders: point.orders,
    }));
  }

  const bucketSize = Math.ceil(points.length / bucketCount);
  const buckets: Array<{ date: string; revenue: number; orders: number }> = [];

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

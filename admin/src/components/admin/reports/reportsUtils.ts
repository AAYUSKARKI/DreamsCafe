export type ReportPeriod = "weekly" | "monthly" | "yearly";

export type ReportPeriodMap = Record<
  ReportPeriod,
  { label: string; days: number }
>;

export const formatMoney = (value: string | number) =>
  `NPR ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

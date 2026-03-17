import type { OrderStats } from "../../../types/api";

export const formatMoney = (value: string) =>
  `NPR ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const formatCount = (value: number) => value.toLocaleString("en-US");

export const buildTrendPoints = (stats: OrderStats) => {
  const values = stats.revenueTrend.map((point) => Number(point.revenue));
  const maxValue = Math.max(...values, 1);
  const height = 80;
  const width = 240;
  return stats.revenueTrend.map((point, index) => {
    const x = (index / (stats.revenueTrend.length - 1 || 1)) * width;
    const y = height - (Number(point.revenue) / maxValue) * height;
    return `${x},${y}`;
  });
};

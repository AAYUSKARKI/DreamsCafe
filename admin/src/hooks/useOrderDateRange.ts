import { useMemo, useState } from "react";

export type OrderDateFilter = "Today" | "Yesterday" | "1 Week";

export const defaultOrderDateFilters: OrderDateFilter[] = [
  "Today",
  "Yesterday",
  "1 Week",
];

export function useOrderDateRange(
  initialFilter: OrderDateFilter = "Today"
) {
  const [dateFilter, setDateFilter] = useState<OrderDateFilter>(initialFilter);

  const range = useMemo(() => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 6);

    const startOfDay = (value: Date) =>
      new Date(value.getFullYear(), value.getMonth(), value.getDate());
    const endOfDay = (value: Date) =>
      new Date(
        value.getFullYear(),
        value.getMonth(),
        value.getDate(),
        23,
        59,
        59,
        999
      );

    if (dateFilter === "Today") {
      return {
        from: startOfDay(today).toISOString(),
        to: endOfDay(today).toISOString(),
      };
    }

    if (dateFilter === "Yesterday") {
      return {
        from: startOfDay(yesterday).toISOString(),
        to: endOfDay(yesterday).toISOString(),
      };
    }

    return {
      from: startOfDay(weekAgo).toISOString(),
      to: endOfDay(today).toISOString(),
    };
  }, [dateFilter]);

  return {
    dateFilter,
    setDateFilter,
    ...range,
  };
}

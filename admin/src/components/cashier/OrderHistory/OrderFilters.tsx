import { LayoutGroup, motion } from "motion/react";
import { Search, X } from "lucide-react";
import type { DateFilter } from "../../../types/order";

export type StatusFilter = "all" | "completed" | "cancelled" | "other";

interface Props {
  filter: DateFilter;
  setFilter: (f: DateFilter) => void;
  status: StatusFilter;
  setStatus: (s: StatusFilter) => void;
  search: string;
  setSearch: (q: string) => void;
}

const filters: DateFilter[] = ["Today", "Yesterday", "Last 7 Days"];
const statuses: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export default function OrderFilters({
  filter,
  setFilter,
  status,
  setStatus,
  search,
  setSearch,
}: Props) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <LayoutGroup id="order-history-filters">
          <div className="inline-flex rounded-xl bg-[#f3e9d2] p-1 text-[#33261a]">
            {filters.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f)}
                  className={`relative rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active ? "text-[#fdf8ec]" : "text-[#33261a]/80 hover:text-[#33261a]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="history-period-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-[#3b2a1c]"
                    />
                  )}
                  <span className="relative z-10">{f}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <div className="inline-flex rounded-xl border border-[#e4d7bd] bg-white/70 p-0.5">
          {statuses.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatus(s.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                status === s.id
                  ? "bg-[#e9dcc0] font-semibold text-[#3b2a1c]"
                  : "text-[#33261a]/65 hover:text-[#33261a]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <label className="relative block w-full sm:w-60">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#33261a]/45" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search #ID or item..."
          className="w-full rounded-xl border border-[#e4d7bd] bg-white py-1.5 pl-8 pr-8 text-xs text-[#33261a] placeholder:text-[#33261a]/40 focus:border-[#3b2a1c] focus:outline-none sm:text-sm"
        />
        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#33261a]/50 hover:text-[#33261a]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </label>
    </div>
  );
}
import type { DateFilter } from "../../../types/order";

interface Props {
  filter: DateFilter;
  setFilter: (f: DateFilter) => void;
}

export default function OrderFilters({ filter, setFilter }: Props) {
  const filters: DateFilter[] = ["Today", "Yesterday", "Last 7 Days"];

  return (
    <div className="flex gap-1 mb-6 border-b border-gray-200">
      {filters.map((f) => (
        <button
          key={f}
          onClick={() => setFilter(f)}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px
            ${
              filter === f
                ? "border-gray-900 text-gray-900"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
        >
          {f}
        </button>
      ))}
    </div>
  );
}
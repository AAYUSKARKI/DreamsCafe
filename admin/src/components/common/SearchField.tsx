import { Search } from "lucide-react";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  isPending?: boolean;
}

export default function SearchField({
  value,
  onChange,
  placeholder,
  className = "",
  isPending = false,
}: SearchFieldProps) {
  return (
    <div className={`relative w-full sm:w-auto sm:min-w-[240px] ${className}`}>
      <Search
        size={14}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-amber-200"
      />
      {isPending ? (
        <div
          className="absolute right-3 top-1/2 -translate-y-1/2"
          aria-label="Updating search results"
        >
          <div className="app-loader app-loader--sm" aria-hidden="true">
            <span className="app-loader__dot" />
            <span className="app-loader__dot" />
            <span className="app-loader__dot" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

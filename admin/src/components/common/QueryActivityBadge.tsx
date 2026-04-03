interface QueryActivityBadgeProps {
  label?: string;
  className?: string;
}

export default function QueryActivityBadge({
  label = "Updating results",
  className = "",
}: QueryActivityBadgeProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/95 px-3 py-1.5 text-xs font-semibold text-amber-900 shadow-sm ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className="app-loader app-loader--sm" aria-hidden="true">
        <span className="app-loader__dot" />
        <span className="app-loader__dot" />
        <span className="app-loader__dot" />
      </div>
      <span>{label}</span>
    </div>
  );
}

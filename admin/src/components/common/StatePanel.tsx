interface StatePanelProps {
  title: string;
  tone?: "default" | "error";
  actionLabel?: string;
  onAction?: () => void;
}

export default function StatePanel({
  title,
  tone = "default",
  actionLabel,
  onAction,
}: StatePanelProps) {
  const toneClasses =
    tone === "error"
      ? "border-rose-200 text-rose-600"
      : "border-slate-200 text-slate-500";

  return (
    <div
      className={`rounded-2xl border bg-white px-6 py-10 text-center text-sm shadow-sm ${toneClasses}`}
    >
      <p>{title}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-lg border border-current px-3 py-1.5 text-xs font-semibold"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

interface Props {
  label: string;
}

const styles: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  PREPARING: "bg-purple-100 text-purple-700",
  ON_THE_WAY: "bg-indigo-100 text-indigo-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-rose-100 text-rose-700",
  PAID: "bg-emerald-100 text-emerald-700",
  UNPAID: "bg-amber-100 text-amber-700",
  REFUNDED: "bg-slate-200 text-slate-600",
  ACTIVE: "bg-emerald-100 text-emerald-700",
  INACTIVE: "bg-slate-200 text-slate-600",
};

export default function StatusBadge({ label }: Props) {
  const classes = styles[label] ?? "bg-slate-100 text-slate-600";
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${classes}`}>
      {label.replace(/_/g, " ")}
    </span>
  );
}

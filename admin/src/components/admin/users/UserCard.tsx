import { Pencil, Trash2 } from "lucide-react";
import type { ApiUser } from "../../../types/api";
import StatusBadge from "../../common/StatusBadge";

const getInitials = (name: string) => {
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

interface Props {
  user: ApiUser;
  onEdit: (user: ApiUser) => void;
  onDelete: (user: ApiUser) => void;
  onToggleActive: (user: ApiUser) => void;
}

export default function UserCard({
  user,
  onEdit,
  onDelete,
  onToggleActive,
}: Props) {
  return (
    <div className="border border-slate-200 rounded-2xl p-4 bg-white shadow-sm flex flex-col gap-4 hover:border-amber-200 transition">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-amber-50 text-amber-900 font-semibold flex items-center justify-center">
            {getInitials(user.name)}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="text-[11px] px-2 py-1 rounded-full bg-slate-100 text-slate-600 font-semibold">
            {user.role}
          </span>
          <StatusBadge label={user.isActive ? "ACTIVE" : "INACTIVE"} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
        <button
          onClick={() => onToggleActive(user)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-900"
        >
          {user.isActive ? "Deactivate" : "Activate"}
        </button>
        <button
          onClick={() => onEdit(user)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <Pencil size={14} />
          Edit
        </button>
        <button
          onClick={() => onDelete(user)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
        >
          <Trash2 size={14} />
          Delete
        </button>
      </div>
    </div>
  );
}

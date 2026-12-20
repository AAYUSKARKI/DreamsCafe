import { LogOut, UserCircle } from "lucide-react";

interface CashierSidebarFooterProps {
  userName?: string | null;
  onLogout: () => void;
}

export default function CashierSidebarFooter({
  userName,
  onLogout,
}: CashierSidebarFooterProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-slate-600">
        <UserCircle size={16} />
        <span>{userName ?? "Front Desk"}</span>
      </div>

      <button
        onClick={onLogout}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100"
      >
        <LogOut size={14} />
        Log out
      </button>
    </div>
  );
}

import { LogOut, UserCircle } from "lucide-react";

interface CashierSidebarFooterProps {
  userName?: string | null;
  onLogout: () => Promise<void>;
  isLoggingOut?: boolean;
}

export default function CashierSidebarFooter({
  userName,
  onLogout,
  isLoggingOut = false,
}: CashierSidebarFooterProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-slate-600">
        <UserCircle size={16} />
        <span>{userName ?? "Front Desk"}</span>
      </div>

      <button
        onClick={onLogout}
        disabled={isLoggingOut}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
      >
        <LogOut size={14} />
        {isLoggingOut ? "Logging out..." : "Log out"}
      </button>
    </div>
  );
}

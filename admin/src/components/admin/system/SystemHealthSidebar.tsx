import { useEffect, useState } from "react";
import { Activity, Database, HardDrive, Cpu } from "lucide-react";
import { api } from "../../../services/api";
import type { HealthCheck } from "../../../types/api";

const formatNumber = (value: number, digits = 0) =>
  value.toLocaleString("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });

export default function SystemHealthSidebar() {
  const [health, setHealth] = useState<HealthCheck | null>(null);

  useEffect(() => {
    let mounted = true;
    api.health
      .get()
      .then((data) => {
        if (!mounted) return;
        setHealth(data);
      })
      .catch(() => {
        if (!mounted) return;
        setHealth(null);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
          System Health
        </p>
        <Activity size={14} className="text-amber-700" />
      </div>

      {!health ? (
        <div className="h-24 bg-slate-100/80 rounded-xl animate-pulse" />
      ) : (
        <div className="space-y-3 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <span>Uptime</span>
            <span className="font-semibold text-slate-900">
              {formatNumber(health.uptime, 0)}s
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span>CPU Status</span>
            <span className="font-semibold text-amber-700">
              {health.system.cpuStatus}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span>Memory Status</span>
            <span className="font-semibold text-emerald-700">
              {health.system.memoryStatus}
            </span>
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <HardDrive size={12} />
                Heap Used
              </span>
              <span className="font-semibold text-slate-900">
                {formatNumber(health.system.memoryUsage.heapUsed, 2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Cpu size={12} />
                CPU User/System
              </span>
              <span className="font-semibold text-slate-900">
                {formatNumber(health.system.cpuUsage.user, 0)} /{" "}
                {formatNumber(health.system.cpuUsage.system, 0)}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Database size={12} />
                Database
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  health.checks.database.status === "up"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {health.checks.database.status}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {health.checks.database.responseTime}
            </p>
            {health.checks.database.error && (
              <p className="mt-1 text-[11px] text-rose-600">
                {health.checks.database.error}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

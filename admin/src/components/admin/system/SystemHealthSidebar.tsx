import { useQuery } from "@tanstack/react-query";
import { Activity, Database, HardDrive, Cpu } from "lucide-react";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";

// Converts bytes to MB/GB
const formatBytes = (bytes: number) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

// Converts seconds into "1h 20m 15s"
const formatDuration = (seconds: number) => {
  if (seconds === 0) return "0s";

  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  const parts = [];

  if (d > 0) parts.push(`${d}d`);
  if (h > 0 || d > 0) parts.push(`${h}h`);
  if (m > 0 || h > 0) parts.push(`${m}m`);

  if (d === 0 && h === 0) {
    parts.push(`${s}s`);
  }

  // Join the first 3 relevant parts found
  return parts.slice(0, 3).join(" ");
};

// Simplifies large CPU cycle numbers
const formatCpu = (value: number) => {
  if (value > 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value > 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toString();
};

export default function SystemHealthSidebar() {
  const { data: health } = useQuery({
    queryKey: queryKeys.health.system(),
    queryFn: () => api.health.get(),
    staleTime: 5_000,
    refetchInterval: 5_000,
  });
console.log("System health data:", health);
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
              {formatDuration(health.uptime)}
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
                {formatBytes(health.system.memoryUsage.heapUsed)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Cpu size={12} />
                CPU User/System
              </span>
              <span className="font-semibold text-slate-900">
                {formatCpu(health.system.cpuUsage.user)} /{" "}
                {formatCpu(health.system.cpuUsage.system)}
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

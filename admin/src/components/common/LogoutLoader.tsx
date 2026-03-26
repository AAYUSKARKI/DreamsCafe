interface LogoutLoaderProps {
  message?: string;
}

export default function LogoutLoader({
  message = "Logging you out...",
}: LogoutLoaderProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/30 backdrop-blur-sm">
      <div className="flex min-w-[280px] flex-col items-center gap-4 rounded-3xl border border-white/40 bg-white/90 px-8 py-7 text-center shadow-2xl shadow-slate-950/10">
        <div className="app-loader" aria-hidden="true">
          <span className="app-loader__dot" />
          <span className="app-loader__dot" />
          <span className="app-loader__dot" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-slate-900">{message}</p>
          <p className="text-xs text-slate-500">
            Please wait while your session is being closed.
          </p>
        </div>
      </div>
    </div>
  );
}

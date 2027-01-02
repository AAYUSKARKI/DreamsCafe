import { useEffect, useState } from "react";

interface Props {
  clearall: () => void;
  count?: number;
}

export default function CartHeader({ clearall, count = 0 }: Props) {
  // A second tap confirms, so one slip never wipes an order
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 3000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  return (
    <div className="flex items-center justify-between border-b-2 border-dashed border-[#d9c7a3] px-4 py-3">
      <div>
        <p className="font-serif text-lg font-bold">Current order</p>
        <p className="text-xs text-[#33261a]/60">
          {count ? `${count} item${count === 1 ? "" : "s"}` : "Nothing yet"}
        </p>
      </div>
      {count > 0 && (
        <button
          type="button"
          onClick={() => {
            if (armed) clearall();
            setArmed(!armed);
          }}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            armed ? "bg-rose-600 text-white" : "border border-[#d9c7a3] hover:bg-[#f3e9d2]"
          }`}
        >
          {armed ? "Tap to clear" : "Clear"}
        </button>
      )}
    </div>
  );
}
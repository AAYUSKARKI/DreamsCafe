import type { ChangeEvent } from "react";
import { useRef, useState } from "react";
import { Search, X } from "lucide-react";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: Props) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (import.meta.env.MODE === "development") {
      console.log(`[SearchBar] Input changed to: "${newValue}"`);
    }
    onChange(newValue);
  };

  const handleClear = () => {
    onChange("");
    inputRef.current?.focus();
  };

  return (
    <div
      className={`
        flex items-center gap-2 w-full bg-white
        border rounded-xl px-3 transition-all duration-200
        ${
          focused
            ? "border-amber-800 shadow-[0_0_0_3px_rgba(251,146,60,0.12)]"
            : "border-gray-200 shadow-sm hover:border-gray-300"
        }
      `}
    >
      <Search
        size={16}
        strokeWidth={2.2}
        className={`shrink-0 transition-colors duration-200 ${
          focused ? "text-orange-400" : "text-gray-400"
        }`}
      />

      <input
        ref={inputRef}
        type="text"
        placeholder="Search menu items..."
        value={value}
        onChange={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="flex-1 py-3 text-sm text-gray-800 placeholder-gray-400 bg-transparent outline-none font-medium"
      />

      <button
        onClick={handleClear}
        className={`shrink-0 flex items-center justify-center w-5 h-5 rounded-full transition-all duration-150
          ${
            value
              ? "opacity-100 bg-gray-100 hover:bg-gray-200 text-gray-500 cursor-pointer"
              : "opacity-0 pointer-events-none"
          }`}
      >
        <X size={11} strokeWidth={2.5} />
      </button>
    </div>
  );
}
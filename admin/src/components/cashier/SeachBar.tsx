import { useEffect, useRef, useState } from "react";
import { CornerDownLeft, Search, X } from "lucide-react";
import { matches } from "./posCart/POSLines";

interface Props {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

/** "3 momo" or "3x momo" means three of the momo */
function parse(text: string) {
  const match = text.match(/^\s*(\d{1,2})\s*[x×*]?\s+(.*)$/i) ?? text.match(/^\s*(\d{1,2})\s*[x×*]\s*(.*)$/i);
  return match
    ? { count: Math.max(1, Number(match[1])), query: match[2] }
    : { count: 1, query: text };
}

/** True when the words don't yet say which variant */
function needsChoice(line: HTMLButtonElement, query: string) {
  const variant = line.dataset.variant?.toLowerCase();
  const typed = query.toLowerCase().split(/\s+/).filter(Boolean);
  const named = variant?.split(/\s+/).every((word) => typed.some((q) => word.startsWith(q)));
  return line.dataset.sized !== undefined && !named;
}

const label = (line: HTMLButtonElement | undefined, query: string) => {
  if (!line) return "";
  const name = line.dataset.name ?? "";
  // Drop the variant from the label when one still has to be picked
  return needsChoice(line, query) ? name.slice(0, -(line.dataset.variant?.length ?? 0)).trim() : name;
};

/** The dish Enter will add: names that start with the words win */
function findDish(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  const lines = [...document.querySelectorAll<HTMLButtonElement>("[data-pos-add]:not(:disabled)")];
  const name = (line: HTMLButtonElement) => line.dataset.name?.toLowerCase() ?? "";
  const found = lines.filter((l) => matches(name(l), q));
  return found.find((l) => name(l).startsWith(q)) ?? found.find((l) => name(l).includes(` ${q}`)) ?? found[0];
}

export default function SearchBar({ value, onChange, className = "" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value);
  const [next, setNext] = useState({ name: "", choose: false });
  const { count, query } = parse(text);

  // The page can clear the search from outside
  useEffect(() => {
    if (value === "") setText((current) => (parse(current).query ? "" : current));
  }, [value]);

  // Runs after every render, because search results can arrive after the typing
  useEffect(() => {
    const dish = findDish(query);
    const name = label(dish, query);
    const choose = dish ? needsChoice(dish, query) : false;
    setNext((old) => (old.name === name && old.choose === choose ? old : { name, choose }));
  });

  // Just start typing, wherever you are on the screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !/^[a-z0-9/]$/i.test(e.key)) return;
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable=true]")) return;
      if (document.querySelector("[data-pos-paying], [role=dialog]")) return;
      if (e.key === "/") e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const update = (raw: string) => {
    setText(raw);
    onChange(parse(raw).query);
  };

  const add = () => {
    const dish = findDish(query);
    if (!dish) return;
    if (needsChoice(dish, query)) {
      // Arrow keys move between the options, Enter picks one
      dish.focus();
      dish.scrollIntoView({ block: "nearest" });
    } else {
      for (let i = 0; i < count; i++) dish.click();
    }
    update("");
  };

  return (
    <div
      className={`flex w-full items-center gap-2 rounded-xl border border-[#d9c7a3] bg-white px-3 focus-within:border-[#8a6a3b] focus-within:ring-2 focus-within:ring-[#8a6a3b]/20 ${className}`}
    >
      <Search size={18} className="shrink-0 text-[#8a6a3b]" />
      <input
        ref={inputRef}
        value={text}
        onChange={(e) => update(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") update("");
          if (e.key === "Enter" && !e.repeat) {
            e.preventDefault();
            add();
          }
        }}
        placeholder="Type a dish, or “3 momo”, then Enter"
        aria-label="Search menu items"
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent py-3 text-base text-gray-800 outline-none placeholder:text-sm"
      />
      {next.name && (
        <button
          type="button"
          onClick={add}
          className="flex max-w-[45%] shrink-0 items-center gap-1.5 rounded-lg bg-[#3b2a1c] px-3 py-1.5 text-xs font-semibold text-white"
        >
          <span className="truncate">
            {next.choose ? "Choose " : "Add "}
            {!next.choose && count > 1 && `${count} × `}
            {next.name}
          </span>
          <CornerDownLeft size={13} className="shrink-0" />
        </button>
      )}
      {text && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            update("");
            inputRef.current?.focus();
          }}
          className="shrink-0 rounded-full p-1 text-gray-500 hover:bg-gray-100"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
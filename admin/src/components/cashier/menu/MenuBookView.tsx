import { useMemo, useState } from "react";
import type { Category, MenuItem } from "../../../types";
import MenuGrid from "../menu/MenuGrid";

interface MenuBookViewProps {
  categories: Category[];
  items: MenuItem[];
}

export default function MenuBookView({ categories, items }: MenuBookViewProps) {
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);

  const chapters = useMemo(() => {
    const byCategory = new Map<string, MenuItem[]>();
    for (const item of items) {
      const list = byCategory.get(item.categoryId) ?? [];
      list.push(item);
      byCategory.set(item.categoryId, list);
    }

    return categories
      .filter((c) => c.isActive !== false)
      .map((category) => ({
        category,
        items: byCategory.get(category.id) ?? [],
      }))
      .filter((chapter) => chapter.items.length > 0);
  }, [categories, items]);

  if (chapters.length === 0) {
    return null;
  }

  const jumpToChapter = (categoryId: string) => {
    setActiveChapterId(categoryId);
    const el = document.getElementById(`menu-${categoryId}`);
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    el.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div className="rounded-r-2xl rounded-l-md border-l-8 border-[#3b2a1c] bg-[#fdf8ec] p-2 shadow-sm">
      <div className="rounded-r-xl border-4 border-double border-[#8a6a3b]/40 px-4 py-6 sm:px-6">
        <nav
          aria-label="Menu chapters"
          className="mb-6 flex gap-2 overflow-x-auto border-b border-[#d9c7a3] pb-3"
        >
          {chapters.map(({ category, items: chapterItems }) => {
            const isSelected = activeChapterId === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => jumpToChapter(category.id)}
                className={`shrink-0 rounded-full border px-3 py-1 font-serif text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  isSelected
                    ? "border-[#3b2a1c] bg-[#3b2a1c] text-[#fdf8ec]"
                    : "border-[#d9c7a3] bg-white/80 text-[#3b2a1c] hover:border-[#8a6a3b]"
                }`}
              >
                {category.name}
                <span className="ml-1.5 opacity-65">{chapterItems.length}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-10">
          {chapters.map(({ category, items: chapterItems }) => (
            <section
              key={category.id}
              id={`menu-${category.id}`}
              className="scroll-mt-6"
            >
              <div className="sticky top-0 z-10 -mx-2 mb-4 flex items-center gap-3 bg-[#fdf8ec]/95 px-2 py-2 text-[#8a6a3b] backdrop-blur">
                <span className="h-px flex-1 bg-current opacity-40" />
                <h2 className="font-serif text-lg font-bold uppercase tracking-[0.18em]">
                  {category.name}
                </h2>
                <span className="h-px flex-1 bg-current opacity-40" />
              </div>
              <MenuGrid
                items={chapterItems}
                columns="book"
                showCategoryHeadings={false}
              />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
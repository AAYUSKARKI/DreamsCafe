import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'motion/react';
import { MoveHorizontal } from 'lucide-react';
import MenuItemRow from './MenuItemRow';
import { useMenuItems } from '../hooks';
import type { Category, MenuItem } from '../types';

export type ItemsByCategory = Record<string, MenuItem[]>;

// Loads one category and hands its items to the parent; renders nothing
export function CategoryLoader({
  id,
  onLoad,
}: {
  id: string;
  onLoad: (id: string, items: MenuItem[]) => void;
}) {
  const filters = useMemo(() => ({ categoryId: id, isAvailable: true }), [id]);
  const { data } = useMenuItems(filters);

  useEffect(() => {
    if (data) onLoad(id, data);
  }, [id, data, onLoad]);

  return null;
}

interface Page {
  category: Category;
  items: MenuItem[];
  continued: boolean;
}

const ROW = 48; // px per printed line

// Splits each category into pages that fit the screen
function paginate(categories: Category[], byCategory: ItemsByCategory, lines: number, narrow: boolean) {
  const pages: Page[] = [];
  for (const category of categories) {
    let current: MenuItem[] = [];
    let used = 0;
    let continued = false;
    for (const item of byCategory[category.id] ?? []) {
      const sizes = item.variants?.filter((v) => v.isAvailable).length ?? 0;
      const need = sizes ? sizes + 1 : item.name.length > (narrow ? 20 : 30) ? 2 : 1;
      if (current.length && used + need > lines) {
        pages.push({ category, items: current, continued });
        current = [];
        used = 0;
        continued = true;
      }
      current.push(item);
      used += need;
    }
    if (current.length) pages.push({ category, items: current, continued });
  }
  return pages;
}

// Measured from the width only, so a phone's collapsing address bar does not reshuffle pages
function useBookSize() {
  const measure = () => ({
    width: window.innerWidth,
    lines: Math.min(10, Math.max(5, Math.floor((window.innerHeight - 430) / ROW))),
  });
  const [size, setSize] = useState(measure);

  useEffect(() => {
    const onResize = () => setSize((old) => (old.width === window.innerWidth ? old : measure()));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return { lines: size.lines, spread: size.width >= 1024, narrow: size.width < 640 };
}

function Paper({ page, number, height }: { page?: Page; number: number; height: number }) {
  return (
    <div style={{ height }} className="bg-[#FFFAF2] p-2 text-[#053229] dark:bg-[#053229] dark:text-[#FFFAF2]">
      <div className="flex h-full flex-col border-4 border-double border-[#355E58]/40 px-3 pb-2 pt-4 sm:px-6">
        {page && (
          <>
            <h3 className="text-center font-serif text-xl font-bold uppercase tracking-[0.18em] text-[#355E58] dark:text-[#72B0AB]">
              {page.category.name}
              {page.continued && <span className="block text-[10px] normal-case italic tracking-normal">continued</span>}
            </h3>
            <ul className="mt-2 min-h-0 flex-1 overflow-y-auto">
              {page.items.map((item) => (
                <MenuItemRow key={item.id} item={item} />
              ))}
            </ul>
            <p className="pt-1 text-center font-serif text-xs italic opacity-60">{number + 1}</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function MenuBook({
  categories,
  byCategory,
}: {
  categories: Category[];
  byCategory: ItemsByCategory;
}) {
  const reduceMotion = useReducedMotion();
  const { lines, spread, narrow } = useBookSize();
  const pages = useMemo(
    () => paginate(categories, byCategory, lines, narrow),
    [categories, byCategory, lines, narrow],
  );

  const step = spread ? 2 : 1;
  const last = Math.max(0, Math.floor((pages.length - 1) / step) * step);

  const [position, setPosition] = useState(0);
  const [flip, setFlip] = useState<{ from: number; to: number } | null>(null);
  const index = Math.floor(Math.min(position, last) / step) * step;
  const height = lines * ROW + 140;

  const goTo = (target: number) => {
    const to = Math.floor(Math.max(0, Math.min(target, last)) / step) * step;
    if (flip || to === index) return;
    if (!reduceMotion) setFlip({ from: index, to });
    setPosition(to);
  };

  const onPanEnd = (_: PointerEvent, { offset }: PanInfo) => {
    if (Math.abs(offset.x) > 50 && Math.abs(offset.x) > Math.abs(offset.y)) {
      goTo(index + (offset.x < 0 ? step : -step));
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') goTo(index + step);
    if (e.key === 'ArrowLeft') goTo(index - step);
  };

  const paper = (n: number) => <Paper key={n} page={pages[n]} number={n} height={height} />;

  if (!pages.length) {
    return (
      <p role="status" className="rounded-2xl bg-[#FFFAF2] py-24 text-center font-serif italic dark:bg-[#053229]">
        Opening the menu…
      </p>
    );
  }

  const forward = flip ? flip.to > flip.from : true;
  const face = 'absolute inset-0 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';

  // Pages lying flat underneath the turning leaf
  const left = flip && forward ? flip.from : index;
  const right = flip && !forward ? flip.from + 1 : index + 1;
  const single = flip && !forward ? flip.from : index;

  const current = pages[index]?.category.id;
  const onScreen = spread ? [current, pages[index + 1]?.category.id] : [current];

  return (
    <div>
      <nav
        aria-label="Menu categories"
        className="no-scrollbar flex overflow-x-auto rounded-t-2xl border-b border-[#355E58]/20 px-2 bg-[#BCDDDC] text-[#053229] dark:bg-[#053229] dark:text-[#FFEDD1]"
      >
        {categories.map((c) => {
          const first = pages.findIndex((p) => p.category.id === c.id);
          if (first < 0) return null;
          return (
            <button
              type="button"
              key={c.id}
              aria-current={onScreen.includes(c.id)}
              onClick={() => goTo(first)}
              className={`whitespace-nowrap px-4 py-3.5 font-serif text-sm uppercase tracking-widest first:ml-auto last:mr-auto ${
                onScreen.includes(c.id) ? 'font-bold text-[#355E58] dark:text-[#FE9179]' : 'opacity-70 hover:opacity-100'
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </nav>

      <motion.div
        tabIndex={0}
        role="group"
        aria-label="Menu book. Use the arrow keys or swipe to turn pages."
        onPanEnd={onPanEnd}
        onKeyDown={onKeyDown}
        style={{ perspective: 2000, touchAction: 'pan-y' }}
        className="relative cursor-grab select-none shadow-2xl active:cursor-grabbing"
      >
        {spread ? (
          <div className="grid grid-cols-2">
            {paper(left)}
            {paper(right)}
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-12 -translate-x-1/2 bg-linear-to-r from-transparent via-black/10 to-transparent" />
          </div>
        ) : (
          paper(single)
        )}

        {flip && (
          <motion.div
            key={`${flip.from}-${flip.to}`}
            aria-hidden="true"
            initial={{ rotateY: !spread && !forward ? -105 : 0 }}
            animate={{ rotateY: spread ? (forward ? -180 : 180) : forward ? -105 : 0 }}
            transition={{ duration: spread ? 0.8 : 0.55, ease: [0.45, 0.05, 0.25, 1] }}
            onAnimationComplete={() => setFlip(null)}
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: spread && !forward ? 'right center' : 'left center',
            }}
            className={`pointer-events-none absolute inset-y-0 z-10 shadow-2xl ${
              spread ? `w-1/2 ${forward ? 'left-1/2' : 'left-0'}` : 'inset-x-0'
            }`}
          >
            <div className={face}>
              {paper(spread ? (forward ? flip.from + 1 : flip.from) : forward ? flip.from : flip.to)}
            </div>
            {spread && (
              <div className={face} style={{ transform: 'rotateY(180deg)' }}>
                {paper(forward ? flip.to : flip.to + 1)}
              </div>
            )}
          </motion.div>
        )}
      </motion.div>

      <div className="rounded-b-2xl px-4 py-3 bg-[#BCDDDC] text-[#053229] dark:bg-[#053229] dark:text-[#FFEDD1]">
        <div className="h-1 overflow-hidden rounded-full bg-[#355E58]/20">
          <motion.div
            className="h-full rounded-full bg-[#355E58] dark:bg-[#FE9179]"
            animate={{ width: `${((index / step + 1) / (last / step + 1)) * 100}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between font-serif text-sm italic">
          <span className="flex items-center gap-2 opacity-70">
            <motion.span animate={{ x: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 1.6 }}>
              <MoveHorizontal className="size-4" />
            </motion.span>
            {spread ? 'Drag or swipe to turn' : 'Swipe to turn'}
          </span>
          <span aria-live="polite">
            {index / step + 1} / {last / step + 1}
          </span>
        </div>
        {/* Hidden until focused, for keyboard and screen reader users */}
        <button type="button" onClick={() => goTo(index - step)} className="sr-only focus:not-sr-only">
          Previous page
        </button>
        <button type="button" onClick={() => goTo(index + step)} className="sr-only focus:not-sr-only focus:ml-4">
          Next page
        </button>
      </div>
    </div>
  );
}
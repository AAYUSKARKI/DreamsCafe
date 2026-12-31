import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, type PanInfo } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Header, CartStatusBar, Footer } from '../components';
import MenuChapter from '../components/MenuChapter';
import { SeoHead } from '../components/SeoHead';
import { useCategories, useMenuItems } from '../hooks';
import type { Category, MenuItem } from '../types';
import type { VegFilter } from '../components/MenuChapter';



// Height of the sticky menu Header in px
const HEADER_OFFSET = 65;

const FILTERS: { id: VegFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'veg', label: 'Veg' },
  { id: 'nonveg', label: 'Non-veg' },
];

const SEO_QUERY = { isAvailable: true };

const page = {
  enter: (dir: number) => ({ opacity: 0, rotateY: dir * 28, x: dir * 40 }),
  center: { opacity: 1, rotateY: 0, x: 0 },
  exit: (dir: number) => ({ opacity: 0, rotateY: dir * -28, x: dir * -40 }),
};

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = (searchParams.get('search') || '').trim().toLowerCase();

  const [veg, setVeg] = useState<VegFilter>('all');
  const [[selectedId, direction], setView] = useState<[string, number]>([searchParams.get('category') ?? '', 1]);
  const bookRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  const { data: categories = [], isLoading } = useCategories();
  const { data: seoItems = [] } = useMenuItems(SEO_QUERY);

  const active = useMemo(() => categories.filter((c: Category) => c.isActive), [categories]);
  const ids = ['', ...active.map((c: Category) => c.id)];
  const index = Math.max(0, ids.indexOf(selectedId));
  const selected = active.find((c: Category) => c.id === selectedId);
  // A search looks through the whole book
  const chapters = selected && !search ? [selected] : active;

  const open = (id: string, dir?: number) => {
    if (id === selectedId && !search) return;
    if (search) {
      const next = new URLSearchParams(searchParams);
      next.delete('search');
      setSearchParams(next, { replace: true });
    }
    setView([id, dir ?? (ids.indexOf(id) >= index ? 1 : -1)]);
    const book = bookRef.current;
    if (book && book.getBoundingClientRect().top < 0) {
      book.scrollIntoView({ block: 'start' });
    }
  };

  const turn = (step: number) => {
    const next = ids[index + step];
    if (next !== undefined) open(next, step);
  };

  const onPanEnd = (event: PointerEvent, { offset }: PanInfo) => {
    const swiped = Math.abs(offset.x) > 70 && Math.abs(offset.x) > Math.abs(offset.y) * 1.5;
    if (event.pointerType === 'touch' && swiped && !search) turn(offset.x < 0 ? 1 : -1);
  };

  // Bring results into view when searching from further down the page
  useEffect(() => {
    const book = bookRef.current;
    if (search && book && book.getBoundingClientRect().top < 0) {
      book.scrollIntoView({ block: 'start' });
    }
  }, [search]);

  // Arriving from the homepage should start at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const bar = tabsRef.current;
    const tab = bar?.querySelector<HTMLElement>('[aria-current="true"]');
    if (bar && tab) {
      bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.clientWidth) / 2, behavior: 'smooth' });
    }
  }, [selectedId]);

  const menuJsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://dreamscafe.com.np/' },
          { '@type': 'ListItem', position: 2, name: 'Menu', item: 'https://dreamscafe.com.np/menu' },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Menu',
        '@id': 'https://dreamscafe.com.np/menu#menu',
        name: 'Dreams Cafe Menu',
        provider: { '@id': 'https://dreamscafe.com.np/#cafe' },
        hasMenuSection: {
          '@type': 'MenuSection',
          name: 'All',
          hasMenuItem: seoItems.slice(0, 30).map((item: MenuItem) => ({
            '@type': 'MenuItem',
            name: item.name,
            offers: { '@type': 'Offer', priceCurrency: 'NPR', price: Number(item.price) || undefined },
          })),
        },
      },
    ],
    [seoItems]
  );

  const arrow =
    'flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold disabled:invisible';

  return (
    <MotionConfig reducedMotion="user">
      <SeoHead
        title={
          selected
            ? `${selected.name} Menu — Dreams Cafe Biratchowk`
            : 'Menu — Dreams Cafe Biratchowk & Koshi Haraicha'
        }
        description="Browse coffee, snacks, mains, desserts, and beverages at Dreams Cafe in Koshi Haraicha & Biratchowk, Morang. Dine-in and local delivery daily 8 AM–9 PM."
        canonicalPath="/menu"
        noindex={Boolean(search || veg !== 'all')}
        jsonLd={menuJsonLd}
      />

      <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#e9dfcc] font-display text-[#33261a] dark:bg-background-dark dark:text-slate-100">
        <Header variant="menu" />
        <h1 className="sr-only">Dreams Cafe Menu</h1>

        <nav
          aria-label="Menu categories"
          style={{ top: HEADER_OFFSET }}
          className="sticky z-40 shadow-md bg-[#f3e9d2] text-[#33261a] dark:bg-[#3b2a1c] dark:text-[#f6ecd9]"
        >
          <div ref={tabsRef} className="no-scrollbar relative mx-auto flex max-w-5xl overflow-x-auto px-2">
            {ids.map((id) => {
              const isOpen = id === (search ? '' : selectedId);
              return (
                <button
                  type="button"
                  key={id || 'all'}
                  aria-current={isOpen}
                  onClick={() => open(id)}
                  className={`relative whitespace-nowrap px-4 py-3.5 font-serif text-sm uppercase tracking-widest ${
                    isOpen ? 'font-bold text-[#8a6a3b] dark:text-[#f3cd86]' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {id ? active.find((c: Category) => c.id === id)?.name : 'Full menu'}
                  {isOpen && (
                    <motion.span
                      layoutId="bookmark"
                      className="absolute inset-x-3 bottom-0 h-0.75 rounded-t bg-[#8a6a3b] dark:bg-[#f3cd86]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <main className="mx-auto w-full max-w-5xl flex-1 px-2 pb-32 pt-4 sm:px-4">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            {FILTERS.map((f) => (
              <button
                type="button"
                key={f.id}
                aria-pressed={veg === f.id}
                onClick={() => setVeg(f.id)}
                className={`rounded-full px-4 py-1 text-xs font-semibold ${
                  veg === f.id ? 'bg-[#3b2a1c] text-[#f6ecd9]' : 'border border-[#8a6a3b]/40'
                }`}
              >
                {f.label}
              </button>
            ))}
            {search && (
              <button type="button" onClick={() => open('')} className="flex items-center gap-1 text-xs">
                “{search}” <X className="size-3.5" />
              </button>
            )}
          </div>

          <div ref={bookRef} style={{ scrollMarginTop: HEADER_OFFSET + 56, perspective: 1800 }}>
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={search ? 'search' : selectedId || 'all'}
                custom={direction}
                variants={page}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: 'easeInOut' }}
                onPanEnd={onPanEnd}
                style={{ transformOrigin: 'left center', touchAction: 'pan-y' }}
                className="rounded-r-2xl rounded-l-md border-l-10 border-[#3b2a1c] bg-[#fdf8ec] p-2 shadow-xl dark:bg-slate-900"
              >
                <div className="min-h-[60vh] rounded-r-xl border-4 border-double border-[#8a6a3b]/40 px-3 py-7 sm:px-8">
                  {isLoading ? (
                    <p role="status" className="py-20 text-center font-serif italic">Opening the menu…</p>
                  ) : (
                    <>
                      {chapters.map((c: Category) => (
                        <MenuChapter key={c.id} category={c} veg={veg} search={search} />
                      ))}
                      {/* Shows only when every chapter came up empty */}
                      <p className="hidden py-20 text-center font-serif italic only:block">
                        Nothing here matches.
                      </p>
                    </>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {!search && (
            <div className="mt-3 flex items-center justify-between">
              <button type="button" className={arrow} disabled={index === 0} onClick={() => turn(-1)}>
                <ChevronLeft className="size-4" /> Previous
              </button>
              <span className="font-serif text-sm italic opacity-70">
                {index === 0 ? 'Full menu' : `Page ${index} of ${ids.length - 1}`}
              </span>
              <button type="button" className={arrow} disabled={index === ids.length - 1} onClick={() => turn(1)}>
                Next <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </main>

        <Footer />
        <CartStatusBar />
      </div>
    </MotionConfig>
  );
}
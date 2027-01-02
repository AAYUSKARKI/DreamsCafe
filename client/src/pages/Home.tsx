import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, BookOpen, Check, MapPin, Phone, Search, Utensils } from 'lucide-react';
import { Header, Footer, CartStatusBar } from '../components';
import MenuItemRow from '../components/MenuItemRow';
import MenuBook, { CategoryLoader, type ItemsByCategory } from '../components/MenuBook';
import { SeoHead } from '../components/SeoHead';
import { useCategories, useMenuItems } from '../hooks';

import { useTopItemIds } from '../hooks/useTopItems';
import { useCart } from '../context/CartContext';
import { toNumber } from '../lib';
import type { Category, MenuItem } from '../types';

const CAFE = { deliveryPhones: ['9707201255', '9815356356'], open: 8, close: 21 };

// [Nepali, English]
const MOMENTS = [
  { from: 8, line: 'Had your morning chiya?' },
  { from: 11, line: 'Time for lunch.' },
  { from: 15, line: 'Time for a snack!' },
  { from: 18, line: 'No cooking tonight.' },
];

// [icon number, Nepali title, English title, Nepali detail, English detail]
const STEPS = [
  ['1', 'Pick your food', 'Browse the menu or search.'],
  ['2', 'Add to order', 'Tap + on anything you fancy.'],
  ['3', 'Get it delivered', 'Inside Biratchowk. Pay by cash or QR.'],
];

const tel = (n: string) => `tel:+977${n}`;

const nepalHour = () =>
  Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kathmandu',
      hour: 'numeric',
      hourCycle: 'h23',
    }).format(new Date()),
  );

const rise = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
};
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      variants={rise}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Photo({ item, className = '' }: { item: MenuItem; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-[#BCDDDC] ${className}`}>
      {item.image ? (
        <img src={item.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <Utensils className="absolute inset-0 m-auto h-1/3 w-1/3 text-[#355E58]" />
      )}
    </div>
  );
}

// Dishes around a plate, the chosen one served in the middle
function Plate({ items, active, onPick }: { items: MenuItem[]; active: number; onPick: (i: number) => void }) {
  const dish = items[active];
  const { scrollY } = useScroll();
  const turn = useTransform(scrollY, [0, 600], [0, 40]);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-130">
      <div className="absolute inset-[4%] rounded-full bg-[#FFFAF2] shadow-[0_40px_80px_-30px_rgba(5,50,41,0.35)] dark:bg-[#0B4136]" />
      <motion.div
        style={{ rotate: turn }}
        className="absolute inset-[18%] rounded-full border-2 border-dashed border-[#355E58]/40 dark:border-[#72B0AB]/40"
      />

      <Link to={`/item/${dish.id}`} aria-label={dish.name} className="absolute inset-[27%]">
        <AnimatePresence initial={false}>
          <motion.div
            key={dish.id}
            initial={{ opacity: 0, scale: 0.6, rotate: -60 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ type: 'spring', stiffness: 160, damping: 20 }}
            className="absolute inset-0"
          >
            <Photo item={dish} className="h-full w-full rounded-full shadow-xl ring-8 ring-[#FFFAF2]" />
          </motion.div>
        </AnimatePresence>
      </Link>

      {items.map((item, i) => {
        const angle = (i / items.length) * 2 * Math.PI - Math.PI / 2;
        return (
          <motion.button
            key={item.id}
            type="button"
            aria-label={item.name}
            aria-pressed={i === active}
            onClick={() => onPick(i)}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: i === active ? 1.15 : 1 }}
            whileHover={{ scale: 1.15 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            // Centre with margins so motion's scale does not override the position
            className={`absolute -ml-[9.5%] -mt-[9.5%] aspect-square w-[19%] rounded-full p-1 shadow-lg ${
              i === active ? 'bg-[#355E58] dark:bg-[#FE9179]' : 'bg-[#FFFAF2]'
            }`}
            style={{ left: `${50 + 40 * Math.cos(angle)}%`, top: `${50 + 40 * Math.sin(angle)}%` }}
          >
            <Photo item={item} className="h-full w-full rounded-full" />
          </motion.button>
        );
      })}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const { addToCart, itemCount } = useCart();
  const { data: menuItems = [] } = useMenuItems({ isAvailable: true });
  const { data: categories = [] } = useCategories();

  const [hour, setHour] = useState(nepalHour);
  // The phone shortcuts would cover the first dish, so they wait for a scroll
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 500));
  const [active, setActive] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [added, setAdded] = useState('');
  const [query, setQuery] = useState('');

  const tabs = useMemo(() => categories.filter((c: Category) => c.isActive), [categories]);

  // Every category's items, shared by the search and the book
  const [byCategory, setByCategory] = useState<ItemsByCategory>({});
  const onLoad = useCallback((id: string, items: MenuItem[]) => {
    setByCategory((old) =>
      JSON.stringify(old[id]) === JSON.stringify(items) ? old : { ...old, [id]: items },
    );
  }, []);

  // Real best sellers go on the plate; until there are enough, dishes with photos do
  const { data: topIds } = useTopItemIds();
  const { plate, isTop } = useMemo(() => {
    const byId = new Map(Object.values(byCategory).flat().map((i) => [i.id, i]));
    const top = (topIds ?? []).flatMap((id) => byId.get(id) ?? []);
    if (top.length >= 4) return { plate: top.slice(0, 6), isTop: true };
    const withPhotosFirst = [...menuItems].sort((a, b) => Number(!!b.image) - Number(!!a.image));
    return { plate: withPhotosFirst.slice(0, 6), isTop: false };
  }, [topIds, byCategory, menuItems]);
  const picked = plate[active] ? active : 0;
  const dish: MenuItem | undefined = plate[picked];
  const variant = dish?.variants?.find((v) => v.isAvailable);
  const soldOut = !!dish?.variants?.length && !variant;

  const term = query.trim().toLowerCase();
  const matches = term
    ? tabs.flatMap((c: Category) =>
        (byCategory[c.id] ?? []).filter((i) => `${i.name} ${c.name}`.toLowerCase().includes(term)),
      )
    : [];
  const stillLoading = tabs.some((c: Category) => !byCategory[c.id]);

  const bookRef = useRef<HTMLElement>(null);
  const readingBook = useInView(bookRef);

  const isOpen = hour >= CAFE.open && hour < CAFE.close;
  const moment = isOpen ? [...MOMENTS].reverse().find((m) => hour >= m.from) : null;

  useEffect(() => {
    const timer = window.setInterval(() => setHour(nepalHour()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!autoPlay || reduceMotion || plate.length < 2) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % plate.length), 3500);
    return () => window.clearInterval(timer);
  }, [autoPlay, reduceMotion, plate.length]);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(''), 1500);
    return () => window.clearTimeout(timer);
  }, [added]);

  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/menu?search=${encodeURIComponent(query.trim())}` : '/menu');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-[#FFEDD1] pb-24 font-display text-[#053229] dark:bg-[#031F19] dark:text-[#FFFAF2] md:pb-0">
        <SeoHead
          title="Dreams Cafe — Coffee & Delivery in Biratchowk"
          description="Dreams Cafe in Koshi Haraicha (Biratchowk), Morang: coffee, snacks, mains and desserts daily 8 AM–9 PM. Dine in, or get delivery inside Biratchowk."
          canonicalPath="/"
          ogType="website"
          image="/Logo.png"
        />
        <Header variant="home" />

        <main>
          <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 pt-8 lg:min-h-[80vh] lg:grid-cols-2">
            <motion.div variants={stagger} initial="hidden" animate="show" className="relative z-30">
              <motion.p variants={rise} className="flex items-center gap-2 text-sm font-semibold">
                <span className={`size-2 rounded-full ${isOpen ? 'bg-[#355E58] dark:bg-[#72B0AB]' : 'bg-[#B89D47]'}`} />
                {isOpen
                  ? 'Open · till 9 PM'
                  : 'Closed · opens 8 AM'}
              </motion.p>
              <motion.p
                variants={rise}
                className="mt-3 flex w-fit items-center gap-2 rounded-full border border-[#355E58]/40 px-4 py-1.5 text-sm font-semibold dark:border-[#72B0AB]/40"
              >
                <MapPin className="size-4 text-[#355E58] dark:text-[#FE9179]" />
                {'Delivery inside Biratchowk only'}
              </motion.p>
              <motion.h1 variants={rise} className="mt-4 font-serif text-6xl font-bold leading-tight lg:text-8xl">
                {'Feeling'} <br />
                <span className="text-[#355E58] dark:text-[#72B0AB]">{'hungry?'}</span>
              </motion.h1>
              <motion.p variants={rise} className="mt-2 font-serif text-xl italic opacity-75">
                {moment ? moment.line : 'See you tomorrow!'}
              </motion.p>

              <div className="relative max-w-md">
              <motion.form
                variants={rise}
                onSubmit={search}
                role="search"
                className="mt-7 flex items-center gap-2 rounded-full bg-[#FFFAF2] p-1.5 pl-5 shadow-md focus-within:ring-2 focus-within:ring-[#355E58] dark:bg-[#0B4136] dark:focus-within:ring-[#FE9179]"
              >
                <Search className="size-5 opacity-50" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
                  aria-label={'Search food'}
                  placeholder={'Search food…'}
                  className="min-w-0 flex-1 border-0 bg-transparent py-2 outline-none focus:ring-0"
                />
                <button
                  type="submit"
                  aria-label={'Search'}
                  className="flex size-10 items-center justify-center rounded-full bg-[#355E58] text-[#FFFAF2] dark:bg-[#FE9179] dark:text-[#053229]"
                >
                  <ArrowRight className="size-5" />
                </button>
              </motion.form>

              {term && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute inset-x-0 top-full z-30 mt-2 max-h-[45vh] overflow-y-auto rounded-2xl border border-[#355E58]/30 bg-[#FFFAF2] px-4 py-2 shadow-2xl dark:border-[#72B0AB]/30 dark:bg-[#053229]"
                >
                  <p role="status" className="py-1 text-xs italic opacity-60">
                    {matches.length
                      ? `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`
                      : stillLoading
                        ? 'Searching…'
                        : 'Not found. Try another name.'}
                  </p>
                  <ul>
                    {matches.map((item) => (
                      <MenuItemRow key={item.id} item={item} />
                    ))}
                  </ul>
                </motion.div>
              )}
              </div>

              <motion.div variants={rise} className="mt-5 flex flex-wrap gap-3">
                <motion.a
                  href="#full-menu"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 rounded-full bg-[#355E58] px-7 py-3.5 font-bold text-[#FFFAF2] shadow-lg dark:bg-[#FE9179] dark:text-[#053229]"
                >
                  {'Order now'} <ArrowRight className="size-4" />
                </motion.a>
                <a
                  href={tel(CAFE.deliveryPhones[0])}
                  className="flex items-center gap-2 rounded-full border border-[#355E58]/50 px-6 py-3.5 font-semibold dark:border-[#72B0AB]/50"
                >
                  <Phone className="size-4" /> {'Call to order'}
                </a>
              </motion.div>
            </motion.div>

            {dish ? (
              <div onPointerDown={() => setAutoPlay(false)} onFocus={() => setAutoPlay(false)}>
                <Plate items={plate} active={picked} onPick={setActive} />
                <div className="mx-auto mt-4 flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#355E58]/20 bg-[#FFFAF2] p-3 pl-5 shadow-lg dark:border-[#72B0AB]/20 dark:bg-[#053229] dark:text-[#FFEDD1]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={dish.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.18 }}
                      className="min-w-0"
                    >
                      {isTop && (
                        <p className="text-xs uppercase tracking-widest text-[#355E58] dark:text-[#FE9179]">
                          {'Most ordered'}
                        </p>
                      )}
                      <p className="truncate font-serif text-lg">
                        {dish.name}
                        {variant ? ` (${variant.name})` : ''}
                      </p>
                      <p className="text-2xl font-bold text-[#355E58] dark:text-[#FE9179]">
                        Rs {toNumber(variant?.price ?? dish.price)}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    disabled={soldOut}
                    onClick={() => {
                      addToCart(dish, 1, variant);
                      setAdded(dish.id);
                    }}
                    className="flex shrink-0 items-center gap-2 rounded-xl bg-[#355E58] px-5 py-3 font-bold text-[#FFFAF2] dark:bg-[#FE9179] dark:text-[#053229] disabled:opacity-50"
                  >
                    {added === dish.id && <Check className="size-5" />}
                    {soldOut
                      ? 'Unavailable'
                      : added === dish.id
                        ? 'Added'
                        : 'Order'}
                  </motion.button>
                </div>
              </div>
            ) : (
              <div className="mx-auto aspect-square w-full max-w-110 animate-pulse rounded-full bg-[#FFFAF2]/60" />
            )}
          </section>

          {tabs.map((c: Category) => (
            <CategoryLoader key={c.id} id={c.id} onLoad={onLoad} />
          ))}

          <motion.ol
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="mx-auto grid max-w-5xl gap-3 px-4 pb-14 sm:grid-cols-3"
          >
            {STEPS.map(([n, title, text]) => (
              <motion.li
                key={n}
                variants={rise}
                className="flex items-center gap-4 rounded-2xl bg-[#FFFAF2] p-4 shadow-sm dark:bg-[#053229]"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#355E58] font-serif text-xl font-bold text-[#FFFAF2] dark:bg-[#72B0AB] dark:text-[#053229]">
                  {n}
                </span>
                <div>
                  <p className="font-serif text-lg font-bold">{title}</p>
                  <p className="text-sm opacity-70">{text}</p>
                </div>
              </motion.li>
            ))}
          </motion.ol>

          <section ref={bookRef} id="full-menu" className="mx-auto max-w-5xl scroll-mt-20 px-2 pb-20 sm:px-4">
            <Reveal className="mb-4 text-center">
              <h2 className="font-serif text-3xl font-bold">{'What’s it today?'}</h2>
            </Reveal>
            <MenuBook categories={tabs} byCategory={byCategory} />
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="mx-auto mt-6 w-fit">
              <Link
                to="/menu"
                className="flex items-center gap-2 rounded-full bg-[#355E58] px-8 py-3.5 font-bold text-[#FFFAF2] shadow-lg dark:bg-[#FE9179] dark:text-[#053229]"
              >
                <BookOpen className="size-5" /> {'Full menu'}
              </Link>
            </motion.div>
          </section>

          <section className="bg-[#BCDDDC] px-5 py-16 dark:bg-[#053229] dark:text-[#FFEDD1]">
            <Reveal className="mx-auto max-w-3xl text-center">
              <h2 className="font-serif text-4xl font-bold">
                {'Home delivery in Biratchowk'}
              </h2>
              <p className="mt-3 opacity-80">
                {'We deliver inside Biratchowk only · Daily 8 AM – 9 PM'}
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {CAFE.deliveryPhones.map((n) => (
                  <motion.a
                    key={n}
                    href={tel(n)}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center justify-center gap-3 rounded-2xl border border-[#355E58]/40 bg-[#FFFAF2] py-4 text-2xl font-semibold dark:border-[#72B0AB]/40 dark:bg-transparent"
                  >
                    <Phone className="size-5 text-[#355E58] dark:text-[#FE9179]" /> {n}
                  </motion.a>
                ))}
              </div>
            </Reveal>
          </section>
        </main>

        <CartStatusBar />
        <Footer />

        {/* Phone shortcuts make way for the order bar once something is added */}
        {itemCount === 0 && scrolled && !readingBook && (
          <nav
            aria-label={'Quick actions'}
            className="fixed inset-x-4 bottom-4 z-50 flex gap-2 rounded-full border border-[#355E58]/20 bg-[#FFFAF2] p-2 shadow-2xl dark:border-[#72B0AB]/20 dark:bg-[#053229] md:hidden"
          >
            <a
              href={tel(CAFE.deliveryPhones[0])}
              aria-label={'Call'}
              className="flex size-12 items-center justify-center rounded-full bg-[#355E58]/15 dark:bg-[#72B0AB]/20 dark:text-[#FFFAF2]"
            >
              <Phone className="size-5" />
            </a>
            <Link
              to="/menu"
              className="flex flex-1 items-center justify-center rounded-full bg-[#355E58] font-bold text-[#FFFAF2] dark:bg-[#FE9179] dark:text-[#053229]"
            >
              {'Order now'}
            </Link>
          </nav>
        )}
      </div>
    </MotionConfig>
  );
}
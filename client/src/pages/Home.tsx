import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Header, Footer, FeaturedProductCard, CartStatusBar } from '../components';
import { useMenuItems } from '../hooks';
import { useLang } from '../hooks/useLang';
import { useCart } from '../context/CartContext';
import { ArrowRight, Check, Loader2, Phone, Search, ShoppingBag, Utensils } from 'lucide-react';
import { formatPrice, toNumber } from '../lib';
import type { MenuItem, MenuItemVariant } from '../types';

type MenuItemWithCategory = MenuItem & {
  category?: string | { name?: string | null } | null;
};

const CAFE = {
  deliveryPhones: ['9707201255', '9815356356'],
  open: 8,
  close: 22,
};

// [Nepali, English]
const MOMENTS = [
  { from: 8, line: ['बिहानको चिया भयो?', 'Had your morning chiya?'] },
  { from: 11, line: ['खाना खाने बेला भयो।', 'Time for lunch.'] },
  { from: 15, line: ['खाजा टाइम भयो!', 'It’s khaja time!'] },
  { from: 18, line: ['आज बेलुका पकाउनु पर्दैन।', 'No cooking tonight.'] },
];

const tel = (n: string) => `tel:+977${n}`;

const nepalHour = () =>
  Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kathmandu', hour: 'numeric', hourCycle: 'h23' }).format(new Date()));

const categoryOf = (item: MenuItemWithCategory): string | undefined =>
  typeof item.category === 'string' ? item.category : item.category?.name ?? undefined;

const firstAvailableVariant = (item?: MenuItem): MenuItemVariant | undefined =>
  item?.variants?.find((v) => v.isAvailable);

function Photo({ item, className = '' }: { item: MenuItemWithCategory; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-linear-to-br from-[#FFE2C7] to-[#FFC9B5] ${className}`}>
      {item.image
        ? <img src={item.image} alt="" loading="lazy" className="h-full w-full object-cover" />
        : <Utensils className="absolute inset-0 m-auto h-1/3 w-1/3 text-[#D81E3F]/60" />}
    </div>
  );
}

// Signature piece: dishes around a plate, the chosen one served in the middle
function Thali({ items, active, onPick }: { items: MenuItemWithCategory[]; active: number; onPick: (i: number) => void }) {
  const dish = items[active];
  if (!dish) return null;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-130">
      <div className="absolute inset-[4%] rounded-full bg-linear-to-br from-white to-[#E9E7E3] dark:from-[#2B2731] dark:to-[#1E1B23] shadow-[0_40px_80px_-30px_rgba(22,19,26,0.35)]" />
      <div className="absolute inset-[18%] rounded-full border border-dashed border-[#16131A]/15 dark:border-white/15" />

      <Link to={dish.id ? `/item/${dish.id}` : '/menu'} aria-label={dish.name} className="absolute inset-[27%]">
        <Photo key={dish.id} item={dish} className="dc-serve h-full w-full rounded-full ring-8 ring-white shadow-xl" />
      </Link>

      {items.map((item, i) => {
        const angle = (i / items.length) * 2 * Math.PI - Math.PI / 2;
        return (
          <button
            key={item.id}
            type="button"
            aria-label={item.name}
            aria-pressed={i === active}
            onClick={() => onPick(i)}
            className={`absolute h-[19%] w-[19%] -translate-x-1/2 -translate-y-1/2 rounded-full p-1 transition-all duration-300 ${i === active ? 'scale-110 bg-[#D81E3F]' : 'bg-white shadow-lg hover:scale-105'}`}
            style={{ left: `${50 + 40 * Math.cos(angle)}%`, top: `${50 + 40 * Math.sin(angle)}%` }}
          >
            <Photo item={item} className="h-full w-full rounded-full" />
          </button>
        );
      })}
    </div>
  );
}

export default function Home() {
  const { data: menuItems = [], isLoading } = useMenuItems({ isAvailable: true }) as {
    data: MenuItemWithCategory[];
    isLoading: boolean;
  };
  const { addToCart } = useCart();
  const [hour, setHour] = useState(nepalHour);
  const { t } = useLang();
  const [active, setActive] = useState(0);
  const [addedDishId, setAddedDishId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setHour(nepalHour()), 60000);
    return () => clearInterval(timer);
  }, []);

  const isOpen = hour >= CAFE.open && hour < CAFE.close;
  const moment = isOpen ? [...MOMENTS].reverse().find((m) => hour >= m.from) : null;

  const plate = menuItems.slice(0, 6);
  const picked = plate[active] ? active : 0;
  const dish = plate[picked];
  const dishVariant = firstAvailableVariant(dish);
  const dishHasVariants = (dish?.variants?.length ?? 0) > 0;
  const dishSoldOut = dishHasVariants && !dishVariant;

  const handleOrderDish = () => {
    if (!dish || dishSoldOut) return;
    addToCart(dish, 1, dishVariant);
    setAddedDishId(dish.id);
    window.setTimeout(() => {
      setAddedDishId((current) => (current === dish.id ? null : current));
    }, 2000);
  };

  const categories = Array.from(new Set(menuItems.map(categoryOf).filter(Boolean))) as string[];
  const shown = menuItems
    .filter((i) => (!category || categoryOf(i) === category) && i.name.toLowerCase().includes(query.trim().toLowerCase()))
    .slice(0, 6);

  return (
    <div className="dc-root min-h-screen overflow-x-clip bg-[#F7F6F3] pb-24 text-[#16131A] dark:bg-[#131117] dark:text-slate-100 md:pb-0">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anek+Devanagari:wght@400;500;600;800&display=swap');
        .dc-root { font-family: 'Anek Devanagari', sans-serif; }
        @keyframes dc-serve { from { opacity: 0; transform: scale(.7) rotate(-40deg); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: no-preference) { .dc-serve { animation: dc-serve .45s cubic-bezier(.2,.9,.3,1.2); } }
      `}</style>
      <Header variant="home" />

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-6 px-5 pb-10 pt-5 lg:grid-cols-2 lg:gap-x-10 lg:pt-10">
          <div className="lg:self-end">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold shadow-sm dark:bg-white/10">
                <span className={`h-2 w-2 rounded-full ${isOpen ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {isOpen ? t('खुला छ · राति १० सम्म', 'Open · till 10 PM') : t('बन्द छ · बिहान ८ बजे खुल्छ', 'Closed · opens 8 AM')}
              </span>
            </div>

            <h1 className="mt-4 text-5xl font-extrabold leading-[1.2] lg:text-[104px] lg:leading-[1.1]">
              {t('भोक', 'Feeling')} <br className="hidden lg:block" />
              <span className="bg-linear-to-r from-[#D81E3F] to-[#FF7A1A] bg-clip-text text-transparent">{t('लाग्यो?', 'hungry?')}</span>
            </h1>
            <p className="mt-1 text-xl opacity-65 lg:mt-3 lg:text-2xl">
              {moment ? t(moment.line[0], moment.line[1]) : t('भोलि भेटौँला!', 'See you tomorrow!')}
            </p>
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            {dish ? (
              <Thali items={plate} active={picked} onPick={setActive} />
            ) : (
              <div className={`mx-auto aspect-square w-full max-w-110 rounded-full bg-white ${isLoading ? 'animate-pulse' : ''}`} />
            )}
          </div>

          {dish && (
            <div aria-live="polite" className="lg:col-start-1 lg:self-start flex items-center justify-between gap-4 rounded-[28px] bg-[#16131A] p-4 dark:ring-1 dark:ring-white/10 pl-6 text-white">
              <div className="min-w-0">
                <Link to={dish.id ? `/item/${dish.id}` : '/menu'} className="block truncate text-xl font-semibold hover:underline">
                  {dish.name}
                  {dishVariant ? ` (${dishVariant.name})` : ''}
                </Link>
                <p className="text-3xl font-extrabold text-[#FFB15C]">
                  रु {toNumber(dishVariant?.price ?? dish.price)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={dishSoldOut}
                  onClick={handleOrderDish}
                  className={`flex items-center gap-2 rounded-2xl px-5 py-4 font-semibold transition hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed ${
                    addedDishId === dish.id ? 'bg-emerald-600 text-white' : 'bg-[#D81E3F] text-white'
                  }`}
                >
                  {addedDishId === dish.id ? (
                    <>
                      <Check className="h-5 w-5" />
                      {t('थपियो', 'Added')}
                    </>
                  ) : dishSoldOut ? (
                    t('उपलब्ध छैन', 'Unavailable')
                  ) : (
                    <>
                      {t('अर्डर गर्ने', 'Order')} <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Menu */}
        <section id="blends" className="scroll-mt-24 rounded-t-[44px] bg-white dark:bg-[#1E1B23]">
          <div className="mx-auto max-w-7xl px-5 py-12">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <h2 className="text-4xl font-extrabold">{t('आज के खाने?', 'What’s it today?')}</h2>
              <label className="flex items-center gap-3 rounded-full bg-[#F7F6F3] px-5 dark:bg-white/10 focus-within:ring-2 focus-within:ring-[#D81E3F] md:w-96">
                <Search className="h-5 w-5 opacity-50" />
                <input value={query} onChange={(e) => setQuery(e.target.value)}
                  aria-label={t('खाना खोज्नुहोस्', 'Search food')} placeholder={t('खाना खोज्नुहोस्…', 'Search food…')}
                  className="min-w-0 flex-1 border-0 bg-transparent py-3.5 outline-none focus:ring-0" />
              </label>
            </div>

            {categories.length > 0 && (
              <div className="mt-6 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {[null, ...categories].map((c) => (
                  <button key={c ?? 'all'} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}
                    className={`shrink-0 rounded-full px-5 py-2 font-semibold transition ${category === c ? 'bg-[#16131A] text-white dark:bg-white dark:text-[#16131A]' : 'bg-[#F7F6F3] dark:bg-white/10'}`}>
                    {c ?? t('सबै', 'All')}
                  </button>
                ))}
              </div>
            )}

            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-[#D81E3F]" />
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((item) => (
                  <FeaturedProductCard
                    key={item.id}
                    id={item.id}
                    image={item.image ?? ''}
                    name={item.name}
                    price={formatPrice(item.price)}
                    description={item.description || ''}
                    badge={item.isVeg ? 'Vegetarian' : undefined}
                    menuItemData={item}
                  />
                ))}
              </div>
            )}
            {!isLoading && shown.length === 0 && (
              <p className="py-10 text-center text-lg">{t('यो भेटिएन। अर्को नाम खोज्नुहोस्।', 'Not found. Try another name.')}</p>
            )}
            <Link to="/menu" className="mx-auto mt-10 flex w-fit items-center gap-2 rounded-full border border-current px-7 py-3 font-semibold">
              {t('पूरा मेनु', 'Full menu')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Order by phone */}
        <section className="bg-white px-5 pb-14 dark:bg-[#1E1B23]">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 rounded-[36px] bg-linear-to-br from-[#D81E3F] to-[#FF7A1A] p-7 text-white md:p-10 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-3xl font-extrabold">{t('फोनमै अर्डर गर्नुहोस्', 'Order by phone')}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {CAFE.deliveryPhones.map((n) => (
                <a key={n} href={tel(n)} className="flex items-center justify-between gap-8 rounded-2xl bg-white/15 px-6 py-4 text-2xl font-semibold hover:bg-white/25">
                  {n} <Phone className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <CartStatusBar />
      <Footer />

      {/* Floating dock on phones */}
      <nav className="fixed inset-x-4 bottom-4 z-50 flex gap-2 rounded-full bg-[#16131A]/90 p-2 shadow-2xl backdrop-blur-lg md:hidden">
        <a href={tel(CAFE.deliveryPhones[0])} aria-label={t('फोन', 'Call')} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white">
          <Phone className="h-5 w-5" />
        </a>
        <Link to="/menu" className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#D81E3F] font-semibold text-white">
          <ShoppingBag className="h-5 w-5" /> {t('अर्डर गर्ने', 'Order now')}
        </Link>
      </nav>
    </div>
  );
}
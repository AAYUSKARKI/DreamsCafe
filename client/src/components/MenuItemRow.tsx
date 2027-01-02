import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { MenuItem, MenuItemVariant } from '../types';

const formatPrice = (price: string | number) => {
  const value = String(price);
  return value.startsWith('Rs') ? value : `Rs ${value}`;
};

function DietMark({ veg }: { veg: boolean }) {
  const label = veg ? 'Vegetarian' : 'Non-vegetarian';
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={`inline-flex size-3 shrink-0 items-center justify-center self-center border ${
        veg ? 'border-green-700' : 'border-red-700'
      }`}
    >
      <span className={`size-1.5 rounded-full ${veg ? 'bg-green-700' : 'bg-red-700'}`} />
    </span>
  );
}

function AddButton({ label, onAdd, disabled }: { label: string; onAdd: () => void; disabled?: boolean }) {
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <motion.button
      type="button"
      disabled={disabled}
      aria-label={disabled ? `${label} is unavailable` : `Add ${label} to order`}
      whileTap={{ scale: 0.8 }}
      onClick={() => {
        onAdd();
        setAdded(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setAdded(false), 1200);
      }}
      className={`flex size-8 shrink-0 items-center justify-center self-center rounded-full border transition-colors disabled:opacity-30 ${
        added
          ? 'border-green-700 bg-green-700 text-white'
          : 'border-[#355E58]/50 text-[#355E58] hover:bg-[#355E58] hover:text-white dark:text-[#72B0AB]'
      }`}
    >
      {added ? <Check className="size-4" /> : <Plus className="size-4" />}
    </motion.button>
  );
}

const Leader = () => (
  <span className="min-w-3 flex-1 translate-y-1.5 self-center border-b border-dotted border-[#355E58]/50" />
);

export default function MenuItemRow({ item }: { item: MenuItem }) {
  const { addToCart } = useCart();
  const all = item.variants ?? [];
  const options = all.filter((v) => v.isAvailable);
  const soldOut = all.length > 0 && options.length === 0;
  const add = (variant?: MenuItemVariant) => addToCart(item, 1, variant);

  const name = (
    <Link to={`/item/${item.id}`} className="font-serif text-[17px] leading-snug hover:underline">
      {item.name}
    </Link>
  );

  return (
    <li className="flex break-inside-avoid gap-3 py-0.5">
      {item.image && (
        <img src={item.image} alt="" loading="lazy" className="size-11 shrink-0 rounded-md object-cover" />
      )}
      <div className="min-w-0 flex-1">
        {options.length === 0 ? (
          <div className="flex min-h-11 items-center gap-2">
            <DietMark veg={item.isVeg} />
            {name}
            <Leader />
            <span className="whitespace-nowrap font-serif font-semibold tabular-nums">
              {soldOut ? 'Sold out' : formatPrice(item.price)}
            </span>
            <AddButton label={item.name} disabled={soldOut} onAdd={() => add()} />
          </div>
        ) : (
          <>
            <div className="flex min-h-8 items-center gap-2">
              <DietMark veg={item.isVeg} />
              {name}
            </div>
            {options.map((v) => (
              <div key={v.id} className="flex min-h-10 items-center gap-2 pl-5">
                <span className="text-sm italic opacity-70">{v.name}</span>
                <Leader />
                <span className="whitespace-nowrap font-serif font-semibold tabular-nums">
                  {formatPrice(v.price)}
                </span>
                <AddButton label={`${item.name}, ${v.name}`} onAdd={() => add(v)} />
              </div>
            ))}
          </>
        )}
      </div>
    </li>
  );
}
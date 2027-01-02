import { Link } from 'react-router-dom';
import { ShoppingCart, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { MenuItem, MenuItemVariant } from '../types';
import { useState } from 'react';

const formatPrice = (price: string) =>
  price.startsWith('Rs') ? price : `Rs ${price}`;

// Zooming image, with a placeholder when an item has none
function CardImage({ image, name }: { image?: string; name: string }) {
  if (!image) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-slate-100 dark:bg-[#0B4136] text-sm text-slate-400">
        No image
      </div>
    );
  }

  return (
    <img
      src={image}
      alt={name}
      loading="lazy"
      decoding="async"
      className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
    />
  );
}

// Items with variants are ordered as one of the available ones
function useVariant(menuItem?: MenuItem) {
  const [selectedId, setSelectedId] = useState('');
  const all = menuItem?.variants ?? [];
  const options = all.filter((v) => v.isAvailable);
  const variant = options.find((v) => v.id === selectedId) ?? options[0];
  const soldOut = all.length > 0 && options.length === 0;

  return { options, variant, soldOut, setSelectedId };
}

function VariantSelect({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: MenuItemVariant[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <select
      aria-label={`Choose an option for ${name}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-primary/20 bg-[#FFFAF2] dark:bg-[#0B4136] px-3 py-2 text-sm text-slate-700 dark:text-slate-200"
    >
      {options.map((v) => (
        <option key={v.id} value={v.id}>
          {v.name} - {formatPrice(v.price)}
        </option>
      ))}
    </select>
  );
}

interface ProductCardProps {
  image: string;
  name: string;
  price: string;
  description: string;
  badge?: string;
  rating?: number;
  showAddToCart?: boolean;
  id?: string;
  veg?: boolean;
  menuItemData?: MenuItem;
}

export default function ProductCard({
  image,
  name,
  price,
  description,
  badge,
  rating: _rating,
  showAddToCart = true,
  id,
  menuItemData,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const { options, variant, soldOut, setSelectedId } = useVariant(menuItemData);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (menuItemData) {
      addToCart(menuItemData, 1, variant);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  const cardBody = (
    <>
      <div className="relative h-56 w-full overflow-hidden">
        <CardImage image={image} name={name} />
        {badge && (
          <div className="absolute top-4 right-4 bg-[#FFFAF2] px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest text-[#FFFAF2]">
            {badge}
          </div>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-[#053229] dark:text-white group-hover:text-[#053229] transition-colors">
            {name}
          </h3>
          <span className="text-[#053229] font-bold text-lg">
            {formatPrice(variant?.price ?? price)}
          </span>
        </div>
        <p className="text-sm text-[#355E58] dark:text-[#BCDDDC] mb-6 flex-1">
          {description}
        </p>
      </div>
    </>
  );

  return (
    <article className="group relative flex flex-col bg-[#FFFAF2] dark:bg-[#0B4136]/50 rounded-2xl overflow-hidden border border-[#355E58]/15 hover:shadow-xl hover:shadow-primary/5 transition-all">
      {id ? (
        <Link to={`/item/${id}`} className="block">
          {cardBody}
        </Link>
      ) : (
        <div className="block">{cardBody}</div>
      )}
      {showAddToCart && (
        <div className="px-5 pb-5 flex flex-col gap-3">
          {variant && (
            <VariantSelect
              name={name}
              options={options}
              value={variant.id}
              onChange={setSelectedId}
            />
          )}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!menuItemData || soldOut}
            className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-colors ${
              added
                ? 'bg-green-600 text-white'
                : 'bg-[#053229] hover:bg-[#053229]/90 text-[#FFFAF2]'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {added ? (
              <>
                <Check className="w-5 h-5" />
                Added
              </>
            ) : (
              <>
                <ShoppingCart className="w-5 h-5" />
                {soldOut ? 'Unavailable' : 'Add to Cart'}
              </>
            )}
          </button>
        </div>
      )}
    </article>
  );
}

// Simpler version for featured products (Home page)
interface FeaturedProductCardProps {
  image?: string;
  name: string;
  price: string;
  description?: string;
  badge?: string;
  id?: string;
  menuItemData?: MenuItem;
}

export function FeaturedProductCard({
  image,
  name,
  price,
  description,
  badge,
  id,
  menuItemData,
}: FeaturedProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const { options, variant, soldOut, setSelectedId } = useVariant(menuItemData);

  const cardBody = (
    <>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100 dark:bg-[#0B4136]">
        <CardImage image={image} name={name} />
        {badge && (
          <div className="absolute top-4 right-4 bg-[#FFFAF2] px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest text-[#FFFAF2]">
            {badge}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1 px-1">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold text-[#053229] dark:text-white">{name}</h3>
          <p className="text-lg font-black text-[#053229]">
            {formatPrice(variant?.price ?? price)}
          </p>
        </div>
        {description && (
          <p className="text-[#355E58] dark:text-[#BCDDDC]">{description}</p>
        )}
      </div>
    </>
  );

  return (
    <article className="group flex flex-col gap-4">
      {id ? (
        <Link to={`/item/${id}`} className="block">
          {cardBody}
        </Link>
      ) : (
        <div className="block">{cardBody}</div>
      )}
      {variant && (
        <VariantSelect
          name={name}
          options={options}
          value={variant.id}
          onChange={setSelectedId}
        />
      )}
      <button
        type="button"
        disabled={!menuItemData || soldOut}
        onClick={() => {
          if (!menuItemData) return;
          addToCart(menuItemData, 1, variant);
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }}
        className="mt-4 w-full h-11 border border-primary text-[#053229] font-bold rounded-lg hover:bg-[#053229] hover:text-[#FFFAF2] transition-colors"
      >
        {added ? 'Added ✓' : soldOut ? 'Unavailable' : 'Add to Cart'}
      </button>
    </article>
  );
}
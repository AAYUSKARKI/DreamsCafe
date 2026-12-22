import { Link } from 'react-router-dom';
import { ShoppingCart, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { MenuItem } from '../types';
import { useState } from 'react';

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
  // veg,
  menuItemData,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (menuItemData) {
      addToCart(menuItemData, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  return (
    <div className="group relative flex flex-col bg-white dark:bg-slate-800/50 rounded-2xl overflow-hidden border border-primary/10 hover:shadow-xl hover:shadow-primary/5 transition-all">
      <Link to={id ? `/item/${id}` : '#'} className="block">
        <div className="relative h-56 w-full overflow-hidden">
          <div
            className="absolute inset-0 bg-center bg-cover transition-transform duration-500 group-hover:scale-110"
            style={{ backgroundImage: `url("${image}")` }}
          ></div>
          {/* {veg !== undefined && (
            <div className={`absolute top-3 left-3 w-6 h-6 rounded-full flex items-center justify-center ${veg ? 'bg-green-600' : 'bg-red-600'}`}>
              <span className="text-white text-xs font-bold">{veg ? '✓' : '✗'}</span>
            </div>
          )} */}
          {badge && (
            <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest text-background-dark">
              {badge}
            </div>
          )}
        </div>
        <div className="p-5 flex flex-col flex-1">
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors">{name}</h4>
            <span className="text-primary font-bold text-lg">{price}</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 flex-1">{description}</p>
        </div>
      </Link>
      {showAddToCart && (
        <div className="px-5 pb-5">
          <button
            onClick={handleAddToCart}
            disabled={!menuItemData}
            className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-colors ${added
              ? 'bg-green-600 text-white'
              : 'bg-primary hover:bg-primary/90 text-background-dark'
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
                Add to Cart
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

// Simpler version for featured products (Home page)
interface FeaturedProductCardProps {
  image: string;
  name: string;
  price: string;
  description?: string;
  badge?: string;
  id?: string;
  menuItemData?: MenuItem;
}

export function FeaturedProductCard({ image, name, price, description, badge, id, menuItemData }: FeaturedProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <div className="group flex flex-col gap-4">
      <Link to={id ? `/item/${id}` : '#'} className="block">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
          <div
            className="absolute inset-0 bg-center bg-cover group-hover:scale-110 transition-transform duration-500"
            style={{ backgroundImage: `url("${image}")` }}
          ></div>
          {badge && (
            <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest text-background-dark">
              {badge}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1 px-1">
          <div className="flex justify-between items-center">
            <h4 className="text-xl font-bold text-slate-900 dark:text-white">{name}</h4>
            <p className="text-lg font-black text-primary">{price}</p>
          </div>
          <p className="text-slate-500 dark:text-slate-400">{description}</p>
        </div>
      </Link>
      <button
        type="button"
        disabled={!menuItemData}
        onClick={() => {
          if (!menuItemData) return;
          addToCart(menuItemData, 1);
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }}
        className="mt-4 w-full h-11 border border-primary text-primary font-bold rounded-lg hover:bg-primary hover:text-background-dark transition-colors"
      >
        {added ? 'Added ✓' : 'Add to Cart'}
      </button>
    </div>
  );
}
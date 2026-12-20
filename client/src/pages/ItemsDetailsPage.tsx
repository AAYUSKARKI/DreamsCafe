
import { useParams, Link } from "react-router-dom";
import { useMenuItem } from "../hooks/useMenuItems";
import { useCart } from "../context/CartContext";
import { ArrowLeft, Share2, Truck, Leaf, ShoppingBag, Check } from "lucide-react";
import { useState } from "react";

const ItemsDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: menuItem, isLoading, error } = useMenuItem(id || "");
  const { addToCart } = useCart();
  const [addedToCart, setAddedToCart] = useState(false);

  const handleAddToCart = () => {
    if (menuItem) {
      addToCart(menuItem, 1);
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Error or not found state
  if (error || !menuItem) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Product not found</h2>
          <Link to="/menu" className="text-primary hover:underline">Back to Menu</Link>
        </div>
      </div>
    );
  }

  const price = typeof menuItem.price === 'number' 
    ? `Rs ${menuItem.price}` 
    : menuItem.price;

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100">

      {/* Header */}
      <header className="flex items-center justify-between border-b border-primary/10 px-6 py-4 lg:px-40 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-50">
        
        <div className="flex items-center gap-4">
          <div className="text-primary">
            <svg
              className="size-8"
              fill="currentColor"
              viewBox="0 0 48 48"
            >
              <path d="M24 45.8096C19.6865 45.8096 15.4698 44.5305 11.8832 42.134C8.29667 39.7376 5.50128 36.3314 3.85056 32.3462C2.19985 28.361 1.76794 23.9758 2.60947 19.7452C3.451 15.5145 5.52816 11.6284 8.57829 8.5783C11.6284 5.52817 15.5145 3.45101 19.7452 2.60948C23.9758 1.76795 28.361 2.19986 32.3462 3.85057C36.3314 5.50129 39.7376 8.29668 42.134 11.8833C44.5305 15.4698 45.8096 19.6865 45.8096 24L24 24L24 45.8096Z" />
            </svg>
          </div>

          <h2 className="text-xl font-black tracking-tight">Dreams Cafe</h2>
        </div>

        <div className="flex flex-1 justify-end gap-6 items-center">

          <Link to="/menu" className="flex items-center gap-2 text-sm font-semibold hover:text-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
            Back to Menu
          </Link>

          <div className="flex gap-3">
            <button className="flex items-center justify-center rounded-lg h-10 w-10 bg-primary/10 hover:bg-primary/20">
              <Share2 className="w-5 h-5 text-primary" />
            </button>
          </div>

        </div>
      </header>

      {/* Main */}
      <main className="flex flex-1 justify-center py-8 lg:py-12">
        <div className="flex flex-col max-w-[1024px] flex-1 px-6">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">

            {/* Image Section */}
            <div className="flex flex-col gap-4">

              <div
                className="aspect-square w-full bg-center bg-no-repeat bg-cover rounded-2xl shadow-xl overflow-hidden border border-primary/5"
                style={{
                  backgroundImage: `url("${menuItem.image}")`,
                }}
              />

            </div>

            {/* Details Section */}
            <div className="flex flex-col gap-6">

              <div className="flex flex-col gap-2">
                {/* Veg/Non-veg badge */}
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${menuItem.isVeg ? 'bg-green-600' : 'bg-red-600'}`}>
                    <span className="text-white text-xs font-bold">{menuItem.isVeg ? '✓' : '✗'}</span>
                  </div>
                  <span className="text-sm text-slate-500">{menuItem.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}</span>
                </div>

                <h1 className="text-4xl lg:text-5xl font-black">
                  {menuItem.name}
                </h1>

                <p className="text-2xl font-bold text-primary">Rs {price}</p>
              </div>

              <p className="text-lg text-slate-600 dark:text-slate-300">
                {menuItem.description}
              </p>

              {/* Detailed Description */}
              <div className="flex flex-col gap-4 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                <h3 className="text-xl font-bold">About This Product</h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {menuItem.description || 'A delicious choice from Dreams Cafe, made with the finest ingredients.'}
                </p>
                <div className="flex gap-4 mt-2">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Truck className="w-4 h-4 text-primary" />
                    <span>Free shipping over Rs 2000</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Leaf className="w-4 h-4 text-primary" />
                    <span>Ethically sourced</span>
                  </div>
                </div>
              </div>

              {/* Add to Cart */}
              <button 
                onClick={handleAddToCart}
                disabled={!menuItem.isAvailable}
                className={`${addedToCart ? 'bg-green-600' : 'bg-primary'} text-slate-950 h-14 rounded-xl font-black text-lg shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
              >
                {addedToCart ? (
                  <>
                    <Check className="w-5 h-5" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    {menuItem.isAvailable ? `Add to Cart — Rs ${price}` : 'Out of Stock'}
                  </>
                )}
              </button>

            </div>

          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-primary/10 py-10 px-6 lg:px-40 text-center">
        <p className="text-slate-500 text-sm">
          © 2024 Dreams Cafe. Brewed with love.
        </p>
      </footer>

    </div>
  );
};

export default ItemsDetailsPage;

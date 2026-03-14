
import { useParams, Link } from "react-router-dom";
import { getProductById, getRelatedProducts, products } from "../data/mockData";
import { ArrowLeft, Share2, Truck, Leaf, ShoppingBag } from "lucide-react";
const ItemsDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const product = id ? getProductById(id) : products[0];
  const relatedProducts = id ? getRelatedProducts(id, 4) : getRelatedProducts(products[0].id, 4);

  // Fallback if product not found
  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Product not found</h2>
          <Link to="/menu" className="text-primary hover:underline">Back to Menu</Link>
        </div>
      </div>
    );
  }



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
                  backgroundImage: `url("${product.image}")`,
                }}
              />

            </div>

            {/* Details Section */}
            <div className="flex flex-col gap-6">

              <div className="flex flex-col gap-2">
                {product.badge && (
                  <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/20 w-fit">
                    {product.badge}
                  </span>
                )}

                <h1 className="text-4xl lg:text-5xl font-black">
                  {product.name}
                </h1>

                <p className="text-2xl font-bold text-primary">{product.price}</p>
              </div>

              <p className="text-lg text-slate-600 dark:text-slate-300">
                {product.description}
              </p>

              {/* Detailed Description */}
              <div className="flex flex-col gap-4 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                <h3 className="text-xl font-bold">About This Product</h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {product.description}
                </p>
                <div className="flex gap-4 mt-2">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Truck className="w-4 h-4 text-primary" />
                    <span>Free shipping over $20</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Leaf className="w-4 h-4 text-primary" />
                    <span>Ethically sourced</span>
                  </div>
                </div>
              </div>

              {/* Add to Cart */}
              <button className="bg-primary text-slate-950 h-14 rounded-xl font-black text-lg shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-3">
                <ShoppingBag className="w-5 h-5" />
                Add to Cart — {product.price}
              </button>

            </div>

          </div>

        </div>
      </main>

      {/* You Might Also Like Section - Bottom of Page */}
      <section className="py-12 bg-slate-50 dark:bg-slate-800/30">
        <div className="max-w-[1024px] mx-auto px-6">
          <h2 className="text-2xl font-black mb-8">You Might Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relatedProduct) => (
              <Link
                key={relatedProduct.id}
                to={`/items/${relatedProduct.id}`}
                className="group flex flex-col gap-3 p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-md hover:shadow-xl transition-all hover:-translate-y-1"
              >
                <div
                  className="aspect-square w-full rounded-xl bg-center bg-no-repeat bg-cover"
                  style={{
                    backgroundImage: `url("${relatedProduct.image}")`,
                  }}
                />
                <div className="flex flex-col gap-1">
                  <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                    {relatedProduct.name}
                  </h3>
                  <p className="text-primary font-bold">{relatedProduct.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}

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

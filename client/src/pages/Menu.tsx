
import { useState } from 'react';
import { Header, ProductCard, CartStatusBar } from '../components';
import { categories, products } from '../data/mockData';


export default function Menu() {
  const [activeCategory, setActiveCategory] = useState('Coffee');
  const [vegFilter, setVegFilter] = useState<'all' | 'veg' | 'nonveg'>('all');

  // Filter products based on category and veg filter
  const filteredProducts = products.filter(product => {
    const matchesCategory = activeCategory === 'Coffee' || product.category === activeCategory || !product.category;
    const matchesVeg = vegFilter === 'all' || 
      (vegFilter === 'veg' && product.veg === true) || 
      (vegFilter === 'nonveg' && product.veg === false);
    return matchesCategory && matchesVeg;
  });

  // Calculate cart totals (mock for now)
  const itemCount = 3;
  const total = '$21.95';

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        <div className="layout-container flex h-full grow flex-col">
          <Header variant="menu" />
          <main className="flex-1 max-w-[1200px] mx-auto w-full px-4 md:px-10 py-6 space-y-8 pb-32">
            {/* Category Tabs - Text only, no icons */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Categories</h3>
                <button className="text-primary text-sm font-semibold">View All</button>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {categories.map((category, index) => (
                  <button 
                    key={index} 
                    onClick={() => setActiveCategory(category.label)}
                    className={`px-4 py-2 rounded-full transition-all whitespace-nowrap ${category.label === activeCategory ? 'bg-primary text-background-dark font-bold' : 'bg-white dark:bg-slate-800 border border-primary/20 text-slate-600 dark:text-slate-300 hover:bg-primary/10'}`}
                  >
                    {category.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Veg/Nonveg Filter */}
            <section>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Filter:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setVegFilter('all')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${vegFilter === 'all' ? 'bg-primary text-background-dark' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-primary/10'}`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setVegFilter('veg')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-1 ${vegFilter === 'veg' ? 'bg-green-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-green-600/10'}`}
                  >
                    <span className="text-xs">●</span> Veg
                  </button>
                  <button
                    onClick={() => setVegFilter('nonveg')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-1 ${vegFilter === 'nonveg' ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-red-600/10'}`}
                  >
                    <span className="text-xs">●</span> Non-Veg
                  </button>
                </div>
              </div>
            </section>
            {/* Featured Section */}
            <section>
              <h2 className="text-2xl font-bold mb-6">Popular Right Now</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product, index) => (
                  <div key={index}>
                    <ProductCard
                      id={product.id}
                      image={product.image}
                      name={product.name}
                      price={product.price}
                      description={product.description}
                      rating={product.rating}
                      veg={product.veg}
                    />
                  </div>
                ))}
              </div>
              {filteredProducts.length === 0 && (
                <div className="text-center py-10 text-slate-500">
                  No products found in this category.
                </div>
              )}
            </section>
          </main>
          <CartStatusBar itemCount={itemCount} total={total} />
        </div>
      </div>
    </div>
  );
}

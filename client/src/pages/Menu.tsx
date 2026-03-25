import { useState, useMemo } from 'react';
import { Header, ProductCard, CartStatusBar } from '../components';
import { useCategories, useMenuItems } from '../hooks';
import type { Category, MenuItem } from '../types';

export default function Menu() {
  const [activeCategoryId, setActiveCategoryId] = useState<string>('');
  const [vegFilter, setVegFilter] = useState<'all' | 'veg' | 'nonveg'>('all');

  // Fetch categories from API
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  
  // Build menu item filters
  const menuItemFilters = useMemo(() => ({
    categoryId: activeCategoryId || undefined,
    isAvailable: true,
    isVeg: vegFilter === 'veg' ? true : vegFilter === 'nonveg' ? false : undefined,
  }), [activeCategoryId, vegFilter]);

  // Fetch menu items from API
  const { data: menuItems = [], isLoading: menuItemsLoading } = useMenuItems(menuItemFilters);

  // Convert API categories to display format
  const displayCategories = useMemo(() => {
    const cats = categories.map((cat: Category) => ({
      id: cat.id,
      label: cat.name,
      active: cat.isActive,
    }));
    // Add "All" option at the beginning
    return [{ id: '', label: 'All', active: true }, ...cats];
  }, [categories]);

  // Convert API menu items to display format
  const products = useMemo(() => {
    return menuItems.map((item: MenuItem) => ({
      id: item.id,
      image: item.image,
      name: item.name,
      price: typeof item.price === 'number' ? `${item.price}` : item.price,
      description: item.description || '',
      veg: item.isVeg,
      menuItemData: item,
    }));
  }, [menuItems]);

  const isLoading = categoriesLoading || menuItemsLoading;

  if (isLoading) {
    return (
      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
          <div className="layout-container flex h-full grow flex-col">
            <Header variant="menu" />
            <main className="flex-1 max-w-[1200px] mx-auto w-full px-4 md:px-10 py-6 space-y-8 pb-32">
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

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
                {displayCategories.map((category) => (
                  <button 
                    key={category.id || 'all'}
                    onClick={() => setActiveCategoryId(category.id)}
                    className={`px-4 py-2 rounded-full transition-all whitespace-nowrap ${category.id === activeCategoryId ? 'bg-primary text-background-dark font-bold' : 'bg-white dark:bg-slate-800 border border-primary/20 text-slate-600 dark:text-slate-300 hover:bg-primary/10'}`}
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

            {/* Products Section */}
            <section>
              <h2 className="text-2xl font-bold mb-6">
                {activeCategoryId 
                  ? displayCategories.find(c => c.id === activeCategoryId)?.label || 'Products'
                  : 'All Products'
                }
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div key={product.id}>
                    <ProductCard
                      id={product.id}
                      image={product.image}
                      name={product.name}
                      price={product.price}
                      description={product.description}
                      veg={product.veg}
                      menuItemData={product.menuItemData}
                    />
                  </div>
                ))}
              </div>
              {products.length === 0 && (
                <div className="text-center py-10 text-slate-500">
                  No products found in this category.
                </div>
              )}
            </section>
          </main>
          <CartStatusBar />
        </div>
      </div>
    </div>
  );
}

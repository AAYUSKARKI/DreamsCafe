import { useMemo } from 'react';
import MenuItemRow from './MenuItemRow';
import { useMenuItems } from '../hooks';
import type { Category, MenuItem } from '../types';

export type VegFilter = 'all' | 'veg' | 'nonveg';

// Each category asks for its own items, so one long list never cuts off the menu
export default function MenuChapter({
  category,
  veg = 'all',
  search = '',
}: {
  category: Category;
  veg?: VegFilter;
  search?: string;
}) {
  const filters = useMemo(() => ({ categoryId: category.id, isAvailable: true }), [category.id]);
  const { data = [], isLoading } = useMenuItems(filters);

  const items = data.filter(
    (item: MenuItem) =>
      (veg === 'all' || item.isVeg === (veg === 'veg')) &&
      (!search || `${item.name} ${category.name}`.toLowerCase().includes(search))
  );

  if (!isLoading && items.length === 0) return null;

  return (
    <section id={`menu-${category.id}`} className="scroll-mt-32 pt-8 first:pt-0">
      <div className="mb-3 flex items-center gap-3 text-[#8a6a3b] dark:text-[#d9b77c]">
        <span className="h-px flex-1 bg-current opacity-40" />
        <h2 className="text-center font-serif text-2xl font-bold uppercase tracking-[0.18em]">
          {category.name}
        </h2>
        <span className="h-px flex-1 bg-current opacity-40" />
      </div>
      {isLoading ? (
        <div role="status" aria-label={`Loading ${category.name}`} className="space-y-4 py-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-4 animate-pulse rounded bg-[#8a6a3b]/15" />
          ))}
        </div>
      ) : (
        <ul className="gap-x-14 md:columns-2">
          {items.map((item: MenuItem) => (
            <MenuItemRow key={item.id} item={item} />
          ))}
        </ul>
      )}
    </section>
  );
}
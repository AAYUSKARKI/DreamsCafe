import { useMemo, useState } from "react";
import useDebouncedValue from "../../../hooks/useDebouncedValue";
import { usePagination } from "../../../hooks/usePagination";
import type { Category, MenuItem } from "../../../types";

interface UseMenuManagementViewOptions {
  categories: Category[];
  menuItems: MenuItem[];
  pageSize: number;
}

export function useMenuManagementView({
  categories,
  menuItems,
  pageSize,
}: UseMenuManagementViewOptions) {
  const [activeCategory, setActiveCategory] = useState("");
  const [search, setSearch] = useState("");

  const resolvedActiveCategory =
    activeCategory && categories.some((category) => category.id === activeCategory)
      ? activeCategory
      : categories[0]?.id ?? "";

  const deferredSearch = useDebouncedValue(search, 200);
  const isGlobalSearch = deferredSearch.trim().length > 0;

  const filteredItems = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory = isGlobalSearch
        ? true
        : resolvedActiveCategory
          ? item.categoryId === resolvedActiveCategory
          : true;
      const itemName = item.name?.toLowerCase() ?? "";
      const itemDesc = item.description?.toLowerCase() ?? "";
      const matchesSearch =
        !term || itemName.includes(term) || itemDesc.includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [deferredSearch, isGlobalSearch, menuItems, resolvedActiveCategory]);

  const activeCategoryName = useMemo(
    () =>
      categories.find((category) => category.id === resolvedActiveCategory)?.name,
    [categories, resolvedActiveCategory]
  );

  const {
    currentPage,
    totalPages,
    startIndex,
    endIndex,
    setCurrentPage,
  } = usePagination({
    totalItems: filteredItems.length,
    pageSize,
  });

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [currentPage, filteredItems, pageSize]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleCategorySelect = (categoryId: string) => {
    setActiveCategory(categoryId);
    setCurrentPage(1);
  };

  return {
    search,
    setSearch,
    activeCategory,
    setActiveCategory,
    resolvedActiveCategory,
    isGlobalSearch,
    filteredItems,
    activeCategoryName,
    currentPage,
    totalPages,
    startIndex,
    endIndex,
    paginatedItems,
    setCurrentPage,
    handleSearchChange,
    handleCategorySelect,
  };
}

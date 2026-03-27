import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { queryKeys } from "../../../lib/queryClient";
import { invalidateAndBroadcast } from "../../../lib/queryBroadcast";
import { api } from "../../../services/api";
import type { Category } from "../../../types";
import type { MenuCatalogData } from "./menuManagement.types";

const sortCategoriesByOrder = (items: Category[]) =>
  [...items].sort((left, right) => left.order - right.order);

export function useMenuCatalog() {
  const queryClient = useQueryClient();
  const query = useQuery<MenuCatalogData>({
    queryKey: queryKeys.menuCatalog.detail(),
    queryFn: async () => {
      const [categories, menuItems] = await Promise.all([
        api.categories.listAll(),
        api.menuItems.list(),
      ]);
      return { categories, menuItems };
    },
    staleTime: 60_000,
  });

  const categories = useMemo(() => query.data?.categories ?? [], [query.data]);
  const menuItems = useMemo(() => query.data?.menuItems ?? [], [query.data]);

  const updateAdminCategoriesCache = (
    updater: (current: Category[]) => Category[]
  ) => {
    queryClient.setQueryData<Category[]>(queryKeys.categories.admin(), (current) =>
      sortCategoriesByOrder(updater(current ?? []))
    );
  };

  const updateActiveCategoriesCache = (
    updater: (current: Category[]) => Category[]
  ) => {
    queryClient.setQueryData<Category[]>(queryKeys.categories.active(), (current) =>
      sortCategoriesByOrder(updater(current ?? []))
    );
  };

  const refreshCategoryQueries = async () => {
    await Promise.all([
      queryClient.fetchQuery({
        queryKey: queryKeys.categories.admin(),
        queryFn: () => api.categories.listAll(),
      }),
      queryClient.fetchQuery({
        queryKey: queryKeys.categories.active(),
        queryFn: () => api.categories.list(),
      }),
    ]);
  };

  const syncCatalogQueries = async () => {
    await Promise.all([
      invalidateAndBroadcast(queryClient, queryKeys.menuCatalog.all),
      invalidateAndBroadcast(queryClient, queryKeys.categories.admin()),
      invalidateAndBroadcast(queryClient, queryKeys.categories.active()),
      invalidateAndBroadcast(queryClient, queryKeys.menuItems.all),
    ]);
  };

  const toggleAvailabilityMutation = useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
      api.menuItems.toggleAvailability(id, isAvailable),
    onSuccess: async (updatedItem) => {
      queryClient.setQueryData<MenuCatalogData>(
        queryKeys.menuCatalog.detail(),
        (current) =>
          current
            ? {
                ...current,
                menuItems: current.menuItems.map((entry) =>
                  entry.id === updatedItem.id ? updatedItem : entry
                ),
              }
            : current
      );
      await syncCatalogQueries();
    },
  });

  const saveCategoryMutation = useMutation({
    mutationFn: ({
      categoryId,
      payload,
    }: {
      categoryId?: string;
      payload: { name: string };
    }) =>
      categoryId
        ? api.categories.update(categoryId, payload)
        : api.categories.create(payload),
    onSuccess: async (nextCategory, variables) => {
      updateAdminCategoriesCache((current) => {
        const withoutCurrent = current.filter((entry) => entry.id !== nextCategory.id);
        return [...withoutCurrent, nextCategory];
      });
      updateActiveCategoriesCache((current) => {
        const withoutCurrent = current.filter((entry) => entry.id !== nextCategory.id);
        return nextCategory.isActive === false
          ? withoutCurrent
          : [...withoutCurrent, nextCategory];
      });

      queryClient.setQueryData<MenuCatalogData>(
        queryKeys.menuCatalog.detail(),
        (current) => {
          if (!current) return current;

          const nextCategories = variables.categoryId
            ? current.categories.map((entry) =>
                entry.id === nextCategory.id ? nextCategory : entry
              )
            : [...current.categories, nextCategory];

          return {
            categories: nextCategories,
            menuItems: current.menuItems.map((item) =>
              item.categoryId === nextCategory.id
                ? { ...item, category: nextCategory }
                : item
            ),
          };
        }
      );
      await refreshCategoryQueries();
      await syncCatalogQueries();
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (categoryId: string) => api.categories.remove(categoryId),
    onSuccess: async (removedCategory) => {
      updateAdminCategoriesCache((current) =>
        current.filter((entry) => entry.id !== removedCategory.id)
      );
      updateActiveCategoriesCache((current) =>
        current.filter((entry) => entry.id !== removedCategory.id)
      );

      queryClient.setQueryData<MenuCatalogData>(
        queryKeys.menuCatalog.detail(),
        (current) =>
          current
            ? {
                ...current,
                categories: current.categories.filter(
                  (entry) => entry.id !== removedCategory.id
                ),
              }
            : current
      );
      await refreshCategoryQueries();
      await syncCatalogQueries();
    },
  });

  const toggleCategoryStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.categories.toggleStatus(id, isActive),
    onSuccess: async (updatedCategory) => {
      updateAdminCategoriesCache((current) => {
        const withoutCurrent = current.filter((entry) => entry.id !== updatedCategory.id);
        return [...withoutCurrent, updatedCategory];
      });
      updateActiveCategoriesCache((current) => {
        const withoutCurrent = current.filter((entry) => entry.id !== updatedCategory.id);
        return updatedCategory.isActive ? [...withoutCurrent, updatedCategory] : withoutCurrent;
      });

      queryClient.setQueryData<MenuCatalogData>(
        queryKeys.menuCatalog.detail(),
        (current) =>
          current
            ? {
                categories: current.categories.map((entry) =>
                  entry.id === updatedCategory.id ? updatedCategory : entry
                ),
                menuItems: current.menuItems.map((item) =>
                  item.categoryId === updatedCategory.id
                    ? { ...item, category: updatedCategory }
                    : item
                ),
              }
            : current
      );
      await refreshCategoryQueries();
      await syncCatalogQueries();
    },
  });

  const saveItemMutation = useMutation({
    mutationFn: ({
      itemId,
      payload,
    }: {
      itemId?: string;
      payload: FormData;
    }) => (itemId ? api.menuItems.update(itemId, payload) : api.menuItems.create(payload)),
    onSuccess: async (nextItem, variables) => {
      queryClient.setQueryData<MenuCatalogData>(
        queryKeys.menuCatalog.detail(),
        (current) => {
          if (!current) return current;

          const nextMenuItems = variables.itemId
            ? current.menuItems.map((entry) =>
                entry.id === nextItem.id ? nextItem : entry
              )
            : [nextItem, ...current.menuItems];

          return {
            ...current,
            menuItems: nextMenuItems,
          };
        }
      );
      await syncCatalogQueries();
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: (itemId: string) => api.menuItems.remove(itemId),
    onSuccess: async (_removedItem, itemId) => {
      queryClient.setQueryData<MenuCatalogData>(
        queryKeys.menuCatalog.detail(),
        (current) =>
          current
            ? {
                ...current,
                menuItems: current.menuItems.filter(
                  (entry) => entry.id !== itemId
                ),
              }
            : current
      );
      await syncCatalogQueries();
    },
  });

  return {
    data: query.data,
    categories,
    menuItems,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    isSaving: saveItemMutation.isPending,
    isDeletingItem: deleteItemMutation.isPending,
    isCategorySaving: saveCategoryMutation.isPending,
    isDeletingCategory: deleteCategoryMutation.isPending,
    toggleAvailability: toggleAvailabilityMutation.mutateAsync,
    saveCategory: saveCategoryMutation.mutateAsync,
    deleteCategory: deleteCategoryMutation.mutateAsync,
    toggleCategoryStatus: toggleCategoryStatusMutation.mutateAsync,
    saveItem: saveItemMutation.mutateAsync,
    deleteItem: deleteItemMutation.mutateAsync,
  };
}

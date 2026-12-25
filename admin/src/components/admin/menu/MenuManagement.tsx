import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { queryKeys } from "../../../lib/queryClient";
import { invalidateAndBroadcast } from "../../../lib/queryBroadcast";
import { api } from "../../../services/api";
import useDebouncedValue from "../../../hooks/useDebouncedValue";
import { usePagination } from "../../../hooks/usePagination";
import type { Category, MenuItem } from "../../../types";
import {
  toVariantDrafts,
  toVariantPayload,
  validateVariants,
  type VariantDraft,
} from "../../../lib/variants";
import { handleError } from "../../../utils/errorHandler";
import { notifyOperation } from "../../../utils/notificationHandler";
import PageHeader from "../../common/PageHeader";
import StatePanel from "../../common/StatePanel";
import ConfirmDeleteModal from "../../common/ConfirmDeleteModal";
import CategoryPanel from "./CategoryPanel";
import MenuItemsPanel from "./MenuItemsPanel";
import MenuItemModal from "./MenuItemModal";
import CategoryModal from "./CategoryModal";

interface ItemFormState {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  imageFile: File | null;
  isVeg: boolean;
  isAvailable: boolean;
  variants: VariantDraft[];
}

interface CategoryFormState {
  name: string;
}

interface MenuCatalogData {
  categories: Category[];
  menuItems: MenuItem[];
}

const pageSize = 9;

export default function MenuManagement() {
  const queryClient = useQueryClient();
  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery<MenuCatalogData>({
    queryKey: queryKeys.menuCatalog.detail(),
    queryFn: async () => {
      const [categories, menuItems] = await Promise.all([
        api.categories.listAll(),
        api.menuItems.list({ limit: 100 }), // server default is 10
      ]);
      const beveragesCat = categories.find(
  (c) => c.name.trim().toUpperCase() === "BEVERAGES"
);

console.log({
  fetchedTotal: menuItems.length,
  beveragesCategoryIds: categories
    .filter((c) => c.name.trim().toUpperCase() === "BEVERAGES")
    .map((c) => c.id),
  beveragesInFirst100: menuItems.filter(
    (i) => i.categoryId === beveragesCat?.id
  ).length,
  sampleItemKeys: menuItems[0] ? Object.keys(menuItems[0]) : [],
});
      return { categories, menuItems };
    },
    staleTime: 60_000,
  });

  const [activeCategory, setActiveCategory] = useState<string>("");
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [form, setForm] = useState<ItemFormState>({
    name: "",
    description: "",
    price: "",
    categoryId: "",
    imageFile: null,
    isVeg: false,
    isAvailable: true,
    variants: [],
  });
  const [errors, setErrors] = useState<{
    name?: string;
    price?: string;
    categoryId?: string;
    imageFile?: string;
    variants?: string;
  }>({});
  const [categoryForm, setCategoryForm] = useState<CategoryFormState>({
    name: "",
  });
  const [categoryErrors, setCategoryErrors] = useState<{
    name?: string;
  }>({});

  const categories = useMemo(() => data?.categories ?? [], [data?.categories]);
  const menuItems = useMemo(() => data?.menuItems ?? [], [data?.menuItems]);
  const resolvedActiveCategory =
    activeCategory && categories.some((category) => category.id === activeCategory)
      ? activeCategory
      : categories[0]?.id ?? "";

  const sortCategoriesByOrder = (items: Category[]) =>
    [...items].sort((left, right) => left.displayOrder - right.displayOrder);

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

  const isSaving = saveItemMutation.isPending;
  const isDeletingItem = deleteItemMutation.isPending;
  const isCategorySaving = saveCategoryMutation.isPending;
  const isDeletingCategory = deleteCategoryMutation.isPending;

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
  }, [menuItems, resolvedActiveCategory, deferredSearch, isGlobalSearch]);

  const activeCategoryName = useMemo(
    () =>
      categories.find((category) => category.id === resolvedActiveCategory)?.name,
    [resolvedActiveCategory, categories]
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
    return filteredItems.slice(start, start + pageSize).map((item) => ({
      ...item,
      category: categories.find((category) => category.id === item.categoryId),
    }));
  }, [currentPage, filteredItems, categories]);

  const toggleAvailability = async (item: MenuItem) => {
    try {
      const updated = await toggleAvailabilityMutation.mutateAsync({
        id: item.id,
        isAvailable: !item.isAvailable,
      });
      if (!updated) {
        notifyOperation.error("Toggle availability", "Unknown error occurred");
        return;
      }
      notifyOperation.success(
        `Item marked as ${updated.isAvailable ? "available" : "unavailable"}`
      );
    } catch (mutationError) {
      const errorMsg = handleError("Toggle availability", mutationError);
      notifyOperation.error("Toggle availability", errorMsg);
    }
  };

  const openCreateModal = () => {
    const categoryId = resolvedActiveCategory || categories[0]?.id || "";
    setForm({
      name: "",
      description: "",
      price: "",
      categoryId,
      imageFile: null,
      isVeg: false,
      isAvailable: true,
      variants: [],
    });
    setErrors({});
    setEditingItem(null);
    setIsCreateOpen(true);
  };

  const closeCreateModal = () => {
    if (isSaving) return;
    setEditingItem(null);
    setIsCreateOpen(false);
  };

  const closeDeleteModal = () => {
    if (isDeletingItem) return;
    setDeletingItem(null);
  };

  const openCategoryModal = (category?: Category) => {
    if (category) {
      setCategoryForm({
        name: category.name,
      });
      setEditingCategory(category);
    } else {
      setCategoryForm({
        name: "",
      });
      setEditingCategory(null);
    }
    setCategoryErrors({});
    setIsCategoryOpen(true);
  };

  const closeCategoryModal = () => {
    if (isCategorySaving) return;
    setEditingCategory(null);
    setIsCategoryOpen(false);
  };

  const closeCategoryDeleteModal = () => {
    if (isDeletingCategory) return;
    setDeletingCategory(null);
  };

  const openEditModal = (item: MenuItem) => {
    setForm({
      name: item.name,
      description: item.description ?? '',
      price: String(item.price),
      categoryId: item.categoryId,
      imageFile: null,
      isVeg: item.isVeg,
      isAvailable: item.isAvailable,
      variants: toVariantDrafts(item.variants),
    });
    setErrors({});
    setEditingItem(item);
    setIsCreateOpen(true);
  };

  const handleCategorySave = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: { name?: string } = {};
    if (!categoryForm.name.trim()) nextErrors.name = "Category name is required.";
    setCategoryErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      const savedCategory = await saveCategoryMutation.mutateAsync({
        categoryId: editingCategory?.id,
        payload: {
          name: categoryForm.name.trim(),
        },
      });

      if (editingCategory) {
        notifyOperation.success("Category updated");
      } else {
        setActiveCategory(savedCategory.id);
        notifyOperation.success("Category created");
      }
      setEditingCategory(null);
      setIsCategoryOpen(false);
    } catch (mutationError) {
      const errorMsg = handleError("Category save", mutationError);
      notifyOperation.error(
        editingCategory ? "Update category" : "Create category",
        errorMsg
      );
    }
  };

  const handleCategoryDelete = async () => {
    if (!deletingCategory) return;

    try {
      const removed = await deleteCategoryMutation.mutateAsync(deletingCategory.id);
      if (!removed) {
        notifyOperation.error("Delete category", "Unknown error occurred");
        return;
      }
      if (resolvedActiveCategory === deletingCategory.id) {
        setActiveCategory("");
      }
      notifyOperation.success("Category deleted");
      setDeletingCategory(null);
    } catch (mutationError) {
      const errorMsg = handleError("Category delete", mutationError);
      notifyOperation.error("Delete category", errorMsg);
    }
  };

  const handleCategoryToggleActive = async (category: Category) => {
    try {
      const updated = await toggleCategoryStatusMutation.mutateAsync({
        id: category.id,
        isActive: !category.isActive,
      });
      notifyOperation.success(
        `${updated.name} ${updated.isActive ? "activated" : "hidden"}`
      );
    } catch (mutationError) {
      notifyOperation.error(
        "Update category status",
        handleError("Category status", mutationError)
      );
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: {
      name?: string;
      price?: string;
      categoryId?: string;
      imageFile?: string;
      variants?: string;
    } = {};
    if (!form.name.trim()) nextErrors.name = "Item name is required.";
    if (!form.categoryId) nextErrors.categoryId = "Select a category.";
    const priceValue = Number(form.price);
    if (!form.price.trim() || Number.isNaN(priceValue) || priceValue <= 0) {
      nextErrors.price = "Price must be greater than 0.";
    }
    if (!editingItem && !form.imageFile) {
      nextErrors.imageFile = "Image is required for new items.";
    }
    const variantError = validateVariants(form.variants);
    if (variantError) nextErrors.variants = variantError;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("description", form.description.trim());
      formData.append("price", priceValue.toString());
      formData.append("categoryId", form.categoryId);
      formData.append("isVeg", String(form.isVeg));
      formData.append("isAvailable", String(form.isAvailable));
      formData.append("variants", JSON.stringify(toVariantPayload(form.variants)));
      if (form.imageFile) {
        formData.append("image", form.imageFile);
      }

      const savedItem = await saveItemMutation.mutateAsync({
        itemId: editingItem?.id,
        payload: formData,
      });

      if (editingItem) {
        setActiveCategory(savedItem.categoryId);
        notifyOperation.success("Menu item updated");
      } else {
        setActiveCategory(savedItem.categoryId);
        notifyOperation.success("Menu item created");
      }
      setEditingItem(null);
      setIsCreateOpen(false);
    } catch (mutationError) {
      const errorMsg = handleError("Menu item save", mutationError);
      notifyOperation.error(
        editingItem ? "Update menu item" : "Create menu item",
        errorMsg
      );
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;

    try {
      await deleteItemMutation.mutateAsync(deletingItem.id);
      notifyOperation.success("Menu item deleted");
      setDeletingItem(null);
    } catch (mutationError) {
      const errorMsg = handleError("Menu item delete", mutationError);
      notifyOperation.error("Delete menu item", errorMsg);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      <PageHeader
        title="Menu Management"
        description="Manage categories, catalog visibility, and sellable items."
        actions={
          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-amber-900 text-white rounded-lg text-sm flex items-center gap-2"
          >
            <Plus size={16} />
            New Item
          </button>
        }
      />

      {error && !data ? (
        <StatePanel
          title={error instanceof Error ? error.message : "Unable to load menu data."}
          tone="error"
          actionLabel="Retry"
          onAction={() => void refetch()}
        />
      ) : null}

      <div className="flex-1 min-h-0 grid gap-4 xl:grid-cols-[260px_1fr]">
        <CategoryPanel
          categories={categories}
          menuItems={menuItems}
          activeCategory={resolvedActiveCategory}
          onSelect={(categoryId) => {
            setActiveCategory(categoryId);
            setCurrentPage(1);
          }}
          onAdd={() => openCategoryModal()}
          onEdit={openCategoryModal}
          onDelete={setDeletingCategory}
          onToggleActive={handleCategoryToggleActive}
        />

        <MenuItemsPanel
          search={search}
          isGlobalSearch={isGlobalSearch}
          activeCategoryName={activeCategoryName}
          onSearchChange={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
          items={paginatedItems}
          isLoading={isLoading && !data}
          error={error instanceof Error ? error.message : null}
          totalItems={filteredItems.length}
          currentPage={currentPage}
          totalPages={totalPages}
          startIndex={startIndex}
          endIndex={endIndex}
          onToggleAvailability={toggleAvailability}
          onEdit={openEditModal}
          onDelete={setDeletingItem}
          onPageChange={setCurrentPage}
        />
      </div>

      <MenuItemModal
        isOpen={isCreateOpen}
        isSaving={isSaving}
        form={form}
        errors={errors}
        categories={categories}
        editingItem={editingItem}
        onChange={(next) => setForm((prev) => ({ ...prev, ...next }))}
        onClose={closeCreateModal}
        onSubmit={handleSave}
      />

      <CategoryModal
        isOpen={isCategoryOpen}
        isSaving={isCategorySaving}
        form={categoryForm}
        errors={categoryErrors}
        editingCategory={editingCategory}
        onChange={(next) => setCategoryForm((prev) => ({ ...prev, ...next }))}
        onClose={closeCategoryModal}
        onSubmit={handleCategorySave}
      />

      <ConfirmDeleteModal
        isOpen={!!deletingCategory}
        isDeleting={isDeletingCategory}
        title="Delete category"
        itemLabel={deletingCategory?.name ?? ""}
        description="Remove this category from the menu management panel."
        confirmLabel="Delete Category"
        onClose={closeCategoryDeleteModal}
        onConfirm={handleCategoryDelete}
      />

      <ConfirmDeleteModal
        isOpen={!!deletingItem}
        isDeleting={isDeletingItem}
        title="Delete menu item"
        itemLabel={deletingItem?.name ?? ""}
        description="Remove this item from the menu catalog and cashier listings."
        confirmLabel="Delete Item"
        onClose={closeDeleteModal}
        onConfirm={handleDelete}
      />
    </div>
  );
}
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { api } from "../../../services/api";
import { useCachedQuery } from "../../../hooks/useCachedQuery";
import useDebouncedValue from "../../../hooks/useDebouncedValue";
import { usePagination } from "../../../hooks/usePagination";
import type { Category, MenuItem } from "../../../types";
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
}

interface CategoryFormState {
  name: string;
}

const pageSize = 9;

export default function MenuManagement() {
  const {
    data,
    isLoading,
    error,
    refresh,
  } = useCachedQuery<{ categories: Category[]; menuItems: MenuItem[] }>({
    cacheKey: "admin.menu.catalog",
    queryFn: async () => {
      const [categories, menuItems] = await Promise.all([
        api.categories.listAll(),
        api.menuItems.list(),
      ]);
      return { categories, menuItems };
    },
    staleTime: 60_000,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);
  const [isDeletingItem, setIsDeletingItem] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isCategorySaving, setIsCategorySaving] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [isDeletingCategory, setIsDeletingCategory] = useState(false);
  const [form, setForm] = useState<ItemFormState>({
    name: "",
    description: "",
    price: "",
    categoryId: "",
    imageFile: null,
    isVeg: false,
    isAvailable: true,
  });
  const [errors, setErrors] = useState<{
    name?: string;
    price?: string;
    categoryId?: string;
    imageFile?: string;
  }>({});
  const [categoryForm, setCategoryForm] = useState<CategoryFormState>({
    name: "",
  });
  const [categoryErrors, setCategoryErrors] = useState<{
    name?: string;
  }>({});

  useEffect(() => {
    if (!data) return;
    setCategories(data.categories);
    setMenuItems(data.menuItems);
    setActiveCategory((current) => current || data.categories[0]?.id || "");
  }, [data]);

  const deferredSearch = useDebouncedValue(search, 200);
  const isGlobalSearch = deferredSearch.trim().length > 0;

  const filteredItems = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory = isGlobalSearch
        ? true
        : activeCategory
          ? item.categoryId === activeCategory
          : true;
      const itemName = item.name?.toLowerCase() ?? "";
      const itemDesc = item.description?.toLowerCase() ?? "";
      const matchesSearch =
        !term || itemName.includes(term) || itemDesc.includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [menuItems, activeCategory, deferredSearch, isGlobalSearch]);

  const activeCategoryName = useMemo(
    () => categories.find((category) => category.id === activeCategory)?.name,
    [activeCategory, categories]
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
  }, [currentPage, filteredItems]);

  const toggleAvailability = async (item: MenuItem) => {
    try {
      const updated = await api.menuItems.toggleAvailability(
        item.id,
        !item.isAvailable
      );
      if (!updated) {
        notifyOperation.error("Toggle availability", "Unknown error occurred");
        return;
      }
      setMenuItems((prev) =>
        prev.map((entry) => (entry.id === item.id ? updated : entry))
      );
      notifyOperation.success(`Item marked as ${updated.isAvailable ? "available" : "unavailable"}`);
    } catch (error) {
      const errorMsg = handleError("Toggle availability", error);
      notifyOperation.error("Toggle availability", errorMsg);
    }
  };

  const openCreateModal = () => {
    const categoryId = activeCategory || categories[0]?.id || "";
    setForm({
      name: "",
      description: "",
      price: "",
      categoryId,
      imageFile: null,
      isVeg: false,
      isAvailable: true,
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
      description: item.description,
      price: String(item.price),
      categoryId: item.categoryId,
      imageFile: null,
      isVeg: item.isVeg,
      isAvailable: item.isAvailable,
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

    setIsCategorySaving(true);
    try {
      if (editingCategory) {
        const updated = await api.categories.update(editingCategory.id, {
          name: categoryForm.name.trim(),
        });
        if (!updated) {
          notifyOperation.error("Update category", "Unknown error occurred");
          return;
        }
        setCategories((prev) =>
          prev.map((entry) => (entry.id === updated.id ? updated : entry))
        );
        setMenuItems((prev) =>
          prev.map((item) =>
            item.categoryId === updated.id
              ? { ...item, category: updated }
              : item
          )
        );
        notifyOperation.success("Category updated");
      } else {
        const created = await api.categories.create({
          name: categoryForm.name.trim(),
        });
        setCategories((prev) => [...prev, created]);
        setActiveCategory(created.id);
        notifyOperation.success("Category created");
      }
      setEditingCategory(null);
      setIsCategoryOpen(false);
    } catch (error) {
      const errorMsg = handleError("Category save", error);
      notifyOperation.error(editingCategory ? "Update category" : "Create category", errorMsg);
    } finally {
      setIsCategorySaving(false);
    }
  };

  const handleCategoryDelete = async () => {
    if (!deletingCategory) return;

    setIsDeletingCategory(true);
    try {
      const removed = await api.categories.remove(deletingCategory.id);
      if (!removed) {
        notifyOperation.error("Delete category", "Unknown error occurred");
        return;
      }
      setCategories((prev) =>
        prev.filter((entry) => entry.id !== deletingCategory.id)
      );
      if (activeCategory === deletingCategory.id) {
        setActiveCategory("");
      }
      notifyOperation.success("Category deleted");
      setDeletingCategory(null);
    } catch (error) {
      const errorMsg = handleError("Category delete", error);
      notifyOperation.error("Delete category", errorMsg);
    } finally {
      setIsDeletingCategory(false);
    }
  };

  const handleCategoryToggleActive = async (category: Category) => {
    try {
      const updated = await api.categories.toggleStatus(
        category.id,
        !category.isActive
      );
      setCategories((prev) =>
        prev.map((entry) => (entry.id === updated.id ? updated : entry))
      );
      notifyOperation.success(
        `${updated.name} ${updated.isActive ? "activated" : "hidden"}`
      );
    } catch (error) {
      notifyOperation.error(
        "Update category status",
        handleError("Category status", error)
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
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("description", form.description.trim());
      formData.append("price", priceValue.toString());
      formData.append("categoryId", form.categoryId);
      formData.append("isVeg", String(form.isVeg));
      formData.append("isAvailable", String(form.isAvailable));
      if (form.imageFile) {
        formData.append("image", form.imageFile);
      }

      if (editingItem) {
        const updated = await api.menuItems.update(editingItem.id, formData);
        if (!updated) {
          notifyOperation.error("Update menu item", "Unknown error occurred");
          return;
        }
        setMenuItems((prev) =>
          prev.map((entry) => (entry.id === updated.id ? updated : entry))
        );
        setActiveCategory(updated.categoryId);
        notifyOperation.success("Menu item updated");
      } else {
        const created = await api.menuItems.create(formData);
        setMenuItems((prev) => [created, ...prev]);
        setActiveCategory(created.categoryId);
        notifyOperation.success("Menu item created");
      }
      setEditingItem(null);
      setIsCreateOpen(false);
    } catch (error) {
      const errorMsg = handleError("Menu item save", error);
      notifyOperation.error(editingItem ? "Update menu item" : "Create menu item", errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;

    setIsDeletingItem(true);
    try {
      const removed = await api.menuItems.remove(deletingItem.id);
      if (!removed) {
        notifyOperation.error("Delete menu item", "Unknown error occurred");
        return;
      }
      setMenuItems((prev) => prev.filter((entry) => entry.id !== deletingItem.id));
      notifyOperation.success("Menu item deleted");
      setDeletingItem(null);
    } catch (error) {
      const errorMsg = handleError("Menu item delete", error);
      notifyOperation.error("Delete menu item", errorMsg);
    } finally {
      setIsDeletingItem(false);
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
          title={error}
          tone="error"
          actionLabel="Retry"
          onAction={() => void refresh()}
        />
      ) : null}

      <div className="flex-1 min-h-0 grid gap-4 xl:grid-cols-[260px_1fr]">
        <CategoryPanel
          categories={categories}
          menuItems={menuItems}
          activeCategory={activeCategory}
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
          error={error}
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

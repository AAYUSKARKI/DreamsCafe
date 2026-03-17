import { useDeferredValue, useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { api } from "../../../services/api";
import type { Category, MenuItem } from "../../../types";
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
  order: string;
}

export default function MenuManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isCategorySaving, setIsCategorySaving] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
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
  }>({});
  const [categoryForm, setCategoryForm] = useState<CategoryFormState>({
    name: "",
    order: "",
  });
  const [categoryErrors, setCategoryErrors] = useState<{
    name?: string;
    order?: string;
  }>({});

  useEffect(() => {
    const loadData = async () => {
      const [categoryData, menuData] = await Promise.all([
        api.categories.listAll(),
        api.menuItems.list(),
      ]);
      setCategories(categoryData);
      setMenuItems(menuData);
      setActiveCategory(categoryData[0]?.id ?? "");
    };
    loadData();
  }, []);

  const deferredSearch = useDeferredValue(search);

  const filteredItems = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (term) {
        return (
          item.name.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term)
        );
      }
      const matchesCategory = activeCategory
        ? item.categoryId === activeCategory
        : true;
      return matchesCategory;
    });
  }, [menuItems, activeCategory, deferredSearch]);

  const toggleAvailability = async (item: MenuItem) => {
    const updated = await api.menuItems.toggleAvailability(
      item.id,
      !item.isAvailable
    );
    if (!updated) return;
    setMenuItems((prev) =>
      prev.map((entry) => (entry.id === item.id ? updated : entry))
    );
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

  const openCategoryModal = (category?: Category) => {
    if (category) {
      setCategoryForm({
        name: category.name,
        order: String(category.order ?? ""),
      });
      setEditingCategory(category);
    } else {
      setCategoryForm({
        name: "",
        order: "",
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
    const nextErrors: { name?: string; order?: string } = {};
    if (!categoryForm.name.trim()) nextErrors.name = "Category name is required.";
    const orderValue = categoryForm.order.trim()
      ? Number(categoryForm.order)
      : undefined;
    if (
      categoryForm.order.trim() &&
      (Number.isNaN(orderValue) || orderValue <= 0)
    ) {
      nextErrors.order = "Order must be a positive number.";
    }
    setCategoryErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsCategorySaving(true);
    try {
      if (editingCategory) {
        const updated = await api.categories.update(editingCategory.id, {
          name: categoryForm.name.trim(),
          order: orderValue ?? editingCategory.order,
        });
        if (!updated) return;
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
      } else {
        const created = await api.categories.create({
          name: categoryForm.name.trim(),
          order: orderValue,
        });
        setCategories((prev) => [...prev, created]);
        setActiveCategory(created.id);
      }
      setEditingCategory(null);
      setIsCategoryOpen(false);
    } finally {
      setIsCategorySaving(false);
    }
  };

  const handleCategoryDelete = async (category: Category) => {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    const removed = await api.categories.remove(category.id);
    if (!removed) return;
    setCategories((prev) => {
      const next = prev.filter((entry) => entry.id !== category.id);
      const fallback = next[0];
      if (activeCategory === category.id) {
        setActiveCategory(fallback?.id ?? "");
      }
      setMenuItems((items) =>
        fallback
          ? items.map((item) =>
              item.categoryId === category.id
                ? { ...item, categoryId: fallback.id, category: fallback }
                : item
            )
          : items
      );
      return next;
    });
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: { name?: string; price?: string; categoryId?: string } = {};
    if (!form.name.trim()) nextErrors.name = "Item name is required.";
    if (!form.categoryId) nextErrors.categoryId = "Select a category.";
    const priceValue = Number(form.price);
    if (!form.price.trim() || Number.isNaN(priceValue) || priceValue <= 0) {
      nextErrors.price = "Price must be greater than 0.";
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

      console.log(
        editingItem ? "Update menu item form data:" : "Create menu item form data:"
      );
      for (const [key, value] of formData.entries()) {
        console.log(key, value);
      }

      if (editingItem) {
        const updated = await api.menuItems.update(editingItem.id, formData);
        if (!updated) return;
        setMenuItems((prev) =>
          prev.map((entry) => (entry.id === updated.id ? updated : entry))
        );
        setActiveCategory(updated.categoryId);
      } else {
        const created = await api.menuItems.create(formData);
        setMenuItems((prev) => [created, ...prev]);
        setActiveCategory(created.categoryId);
      }
      setEditingItem(null);
      setIsCreateOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (item: MenuItem) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    const removed = await api.menuItems.remove(item.id);
    if (!removed) return;
    setMenuItems((prev) => prev.filter((entry) => entry.id !== item.id));
  };

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Menu Management
          </h2>
          <p className="text-sm text-slate-500">
            Update categories, prices, and availability.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-4 py-2 bg-amber-900 text-white rounded-lg text-sm flex items-center gap-2"
        >
          <Plus size={16} />
          New Item
        </button>
      </div>

      <div className="flex-1 min-h-0 grid gap-4 xl:grid-cols-[260px_1fr]">
        <CategoryPanel
          categories={categories}
          menuItems={menuItems}
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
          onAdd={() => openCategoryModal()}
          onEdit={openCategoryModal}
          onDelete={handleCategoryDelete}
        />

        <MenuItemsPanel
          search={search}
          onSearchChange={setSearch}
          items={filteredItems}
          onToggleAvailability={toggleAvailability}
          onEdit={openEditModal}
          onDelete={handleDelete}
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
    </div>
  );
}

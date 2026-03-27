import { useState } from "react";
import type { Category, MenuItem } from "../../../types";
import type {
  ItemFormErrors,
  ItemFormState,
} from "./menuManagement.types";

interface UseMenuItemModalOptions {
  categories: Category[];
  resolvedActiveCategory: string;
  isSaving: boolean;
  isDeletingItem: boolean;
}

const initialForm: ItemFormState = {
  name: "",
  description: "",
  price: "",
  categoryId: "",
  imageFile: null,
  isVeg: false,
  isAvailable: true,
};

export function useMenuItemModal({
  categories,
  resolvedActiveCategory,
  isSaving,
  isDeletingItem,
}: UseMenuItemModalOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<ItemFormState>(initialForm);
  const [errors, setErrors] = useState<ItemFormErrors>({});

  const openCreateModal = () => {
    const categoryId = resolvedActiveCategory || categories[0]?.id || "";
    setForm({
      ...initialForm,
      categoryId,
    });
    setErrors({});
    setEditingItem(null);
    setIsOpen(true);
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
    setIsOpen(true);
  };

  const closeCreateModal = () => {
    if (isSaving) return;
    setEditingItem(null);
    setIsOpen(false);
  };

  const closeDeleteModal = () => {
    if (isDeletingItem) return;
    setDeletingItem(null);
  };

  const validateForm = () => {
    const nextErrors: ItemFormErrors = {};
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

    return {
      hasErrors: Object.keys(nextErrors).length > 0,
      priceValue,
    };
  };

  return {
    isOpen,
    editingItem,
    deletingItem,
    form,
    errors,
    setForm,
    setDeletingItem,
    setEditingItem,
    openCreateModal,
    openEditModal,
    closeCreateModal,
    closeDeleteModal,
    validateForm,
  };
}

import { useState } from "react";
import type { Category } from "../../../types";
import type {
  CategoryFormErrors,
  CategoryFormState,
} from "./menuManagement.types";

interface UseCategoryModalOptions {
  isSaving: boolean;
  isDeletingCategory: boolean;
}

const initialCategoryForm: CategoryFormState = {
  name: "",
};

export function useCategoryModal({
  isSaving,
  isDeletingCategory,
}: UseCategoryModalOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryFormState>(initialCategoryForm);
  const [errors, setErrors] = useState<CategoryFormErrors>({});

  const openCategoryModal = (category?: Category) => {
    if (category) {
      setForm({
        name: category.name,
      });
      setEditingCategory(category);
    } else {
      setForm(initialCategoryForm);
      setEditingCategory(null);
    }

    setErrors({});
    setIsOpen(true);
  };

  const closeCategoryModal = () => {
    if (isSaving) return;
    setEditingCategory(null);
    setIsOpen(false);
  };

  const closeCategoryDeleteModal = () => {
    if (isDeletingCategory) return;
    setDeletingCategory(null);
  };

  const validateForm = () => {
    const nextErrors: CategoryFormErrors = {};
    if (!form.name.trim()) nextErrors.name = "Category name is required.";
    setErrors(nextErrors);

    return {
      hasErrors: Object.keys(nextErrors).length > 0,
    };
  };

  return {
    isOpen,
    editingCategory,
    deletingCategory,
    form,
    errors,
    setForm,
    setEditingCategory,
    setDeletingCategory,
    openCategoryModal,
    closeCategoryModal,
    closeCategoryDeleteModal,
    validateForm,
  };
}

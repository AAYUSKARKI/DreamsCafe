import type { FormEvent } from "react";
import { Plus } from "lucide-react";
import { handleError } from "../../../utils/errorHandler";
import { notifyOperation } from "../../../utils/notificationHandler";
import PageHeader from "../../common/PageHeader";
import StatePanel from "../../common/StatePanel";
import ConfirmDeleteModal from "../../common/ConfirmDeleteModal";
import CategoryModal from "./CategoryModal";
import CategoryPanel from "./CategoryPanel";
import MenuItemModal from "./MenuItemModal";
import MenuItemsPanel from "./MenuItemsPanel";
import { useCategoryModal } from "./useCategoryModal";
import { useMenuCatalog } from "./useMenuCatalog";
import { useMenuItemModal } from "./useMenuItemModal";
import { useMenuManagementView } from "./useMenuManagementView";

const pageSize = 9;

export default function MenuManagement() {
  const {
    data,
    categories,
    menuItems,
    isLoading,
    error,
    refetch,
    isSaving,
    isDeletingItem,
    isCategorySaving,
    isDeletingCategory,
    toggleAvailability,
    saveCategory,
    deleteCategory,
    toggleCategoryStatus,
    saveItem,
    deleteItem,
  } = useMenuCatalog();

  const {
    search,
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
  } = useMenuManagementView({
    categories,
    menuItems,
    pageSize,
  });

  const itemModal = useMenuItemModal({
    categories,
    resolvedActiveCategory,
    isSaving,
    isDeletingItem,
  });

  const categoryModal = useCategoryModal({
    isSaving: isCategorySaving,
    isDeletingCategory,
  });

  const handleToggleAvailability = async (
    item: (typeof menuItems)[number]
  ) => {
    try {
      const updated = await toggleAvailability({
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

  const handleCategorySave = async (event: FormEvent) => {
    event.preventDefault();
    const { hasErrors } = categoryModal.validateForm();
    if (hasErrors) return;

    try {
      const savedCategory = await saveCategory({
        categoryId: categoryModal.editingCategory?.id,
        payload: {
          name: categoryModal.form.name.trim(),
        },
      });

      if (categoryModal.editingCategory) {
        notifyOperation.success("Category updated");
      } else {
        setActiveCategory(savedCategory.id);
        notifyOperation.success("Category created");
      }

      categoryModal.setEditingCategory(null);
      categoryModal.closeCategoryModal();
    } catch (mutationError) {
      const errorMsg = handleError("Category save", mutationError);
      notifyOperation.error(
        categoryModal.editingCategory ? "Update category" : "Create category",
        errorMsg
      );
    }
  };

  const handleCategoryDelete = async () => {
    if (!categoryModal.deletingCategory) return;

    try {
      const removed = await deleteCategory(categoryModal.deletingCategory.id);
      if (!removed) {
        notifyOperation.error("Delete category", "Unknown error occurred");
        return;
      }
      if (resolvedActiveCategory === categoryModal.deletingCategory.id) {
        setActiveCategory("");
      }
      notifyOperation.success("Category deleted");
      categoryModal.setDeletingCategory(null);
    } catch (mutationError) {
      const errorMsg = handleError("Category delete", mutationError);
      notifyOperation.error("Delete category", errorMsg);
    }
  };

  const handleCategoryToggleActive = async (
    category: (typeof categories)[number]
  ) => {
    try {
      const updated = await toggleCategoryStatus({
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
    const { hasErrors, priceValue } = itemModal.validateForm();
    if (hasErrors) return;

    try {
      const formData = new FormData();
      formData.append("name", itemModal.form.name.trim());
      formData.append("description", itemModal.form.description.trim());
      formData.append("price", priceValue.toString());
      formData.append("categoryId", itemModal.form.categoryId);
      formData.append("isVeg", String(itemModal.form.isVeg));
      formData.append("isAvailable", String(itemModal.form.isAvailable));
      if (itemModal.form.imageFile) {
        formData.append("image", itemModal.form.imageFile);
      }

      const savedItem = await saveItem({
        itemId: itemModal.editingItem?.id,
        payload: formData,
      });

      setActiveCategory(savedItem.categoryId);
      notifyOperation.success(
        itemModal.editingItem ? "Menu item updated" : "Menu item created"
      );
      itemModal.setEditingItem(null);
      itemModal.closeCreateModal();
    } catch (mutationError) {
      const errorMsg = handleError("Menu item save", mutationError);
      notifyOperation.error(
        itemModal.editingItem ? "Update menu item" : "Create menu item",
        errorMsg
      );
    }
  };

  const handleDelete = async () => {
    if (!itemModal.deletingItem) return;

    try {
      await deleteItem(itemModal.deletingItem.id);
      notifyOperation.success("Menu item deleted");
      itemModal.setDeletingItem(null);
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
            onClick={itemModal.openCreateModal}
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
          onSelect={handleCategorySelect}
          onAdd={() => categoryModal.openCategoryModal()}
          onEdit={categoryModal.openCategoryModal}
          onDelete={categoryModal.setDeletingCategory}
          onToggleActive={handleCategoryToggleActive}
        />

        <MenuItemsPanel
          search={search}
          isGlobalSearch={isGlobalSearch}
          activeCategoryName={activeCategoryName}
          onSearchChange={handleSearchChange}
          items={paginatedItems}
          isLoading={isLoading && !data}
          error={error instanceof Error ? error.message : null}
          totalItems={filteredItems.length}
          currentPage={currentPage}
          totalPages={totalPages}
          startIndex={startIndex}
          endIndex={endIndex}
          onToggleAvailability={handleToggleAvailability}
          onEdit={itemModal.openEditModal}
          onDelete={itemModal.setDeletingItem}
          onPageChange={setCurrentPage}
        />
      </div>

      <MenuItemModal
        isOpen={itemModal.isOpen}
        isSaving={isSaving}
        form={itemModal.form}
        errors={itemModal.errors}
        categories={categories}
        editingItem={itemModal.editingItem}
        onChange={(next) =>
          itemModal.setForm((prev) => ({ ...prev, ...next }))
        }
        onClose={itemModal.closeCreateModal}
        onSubmit={handleSave}
      />

      <CategoryModal
        isOpen={categoryModal.isOpen}
        isSaving={isCategorySaving}
        form={categoryModal.form}
        errors={categoryModal.errors}
        editingCategory={categoryModal.editingCategory}
        onChange={(next) =>
          categoryModal.setForm((prev) => ({ ...prev, ...next }))
        }
        onClose={categoryModal.closeCategoryModal}
        onSubmit={handleCategorySave}
      />

      <ConfirmDeleteModal
        isOpen={!!categoryModal.deletingCategory}
        isDeleting={isDeletingCategory}
        title="Delete category"
        itemLabel={categoryModal.deletingCategory?.name ?? ""}
        description="Remove this category from the menu management panel."
        confirmLabel="Delete Category"
        onClose={categoryModal.closeCategoryDeleteModal}
        onConfirm={handleCategoryDelete}
      />

      <ConfirmDeleteModal
        isOpen={!!itemModal.deletingItem}
        isDeleting={isDeletingItem}
        title="Delete menu item"
        itemLabel={itemModal.deletingItem?.name ?? ""}
        description="Remove this item from the menu catalog and cashier listings."
        confirmLabel="Delete Item"
        onClose={itemModal.closeDeleteModal}
        onConfirm={handleDelete}
      />
    </div>
  );
}

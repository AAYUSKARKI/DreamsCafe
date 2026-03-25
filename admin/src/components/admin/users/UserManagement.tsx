import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus, Shield } from "lucide-react";
import type { ApiUser, UserRole } from "../../../types/api";
import { useCachedQuery } from "../../../hooks/useCachedQuery";
import { handleError } from "../../../utils/errorHandler";
import { usePagination } from "../../../hooks/usePagination";
import { notifyOperation } from "../../../utils/notificationHandler";
import PageHeader from "../../common/PageHeader";
import PaginationBar from "../../common/PaginationBar";
import SearchField from "../../common/SearchField";
import StatePanel from "../../common/StatePanel";
import ConfirmDeleteModal from "../../common/ConfirmDeleteModal";
import { api } from "../../../services/api";
import UserCard from "./UserCard";
import UserModal from "./UserModal";
import useDebouncedValue from "../../../hooks/useDebouncedValue";

const roleOptions: UserRole[] = ["ADMIN", "CASHIER", "USER"];
const pageSize = 9;

export default function UserManagement() {
  const { data, isLoading, error, refresh } = useCachedQuery<ApiUser[]>({
    cacheKey: "admin.users.list",
    queryFn: () => api.users.list(),
    staleTime: 60_000,
  });
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingUser, setEditingUser] = useState<ApiUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<ApiUser | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "CASHIER" as UserRole,
    password: "",
  });
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

  useEffect(() => {
    if (data) {
      setUsers(data);
    }
  }, [data]);

  const debouncedSearch = useDebouncedValue(search, 200);

  const filteredUsers = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    if (!term) {
      return users;
    }

    return users.filter((user) => {
      const userName = user.name?.toLowerCase() ?? "";
      const userEmail = user.email?.toLowerCase() ?? "";
      const userRole = user.role?.toLowerCase() ?? "";
      return (
        userName.includes(term) ||
        userEmail.includes(term) ||
        userRole.includes(term)
      );
    });
  }, [users, debouncedSearch]);

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    startIndex,
    endIndex,
  } = usePagination({
    totalItems: filteredUsers.length,
    pageSize,
  });

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [currentPage, filteredUsers]);

  const openCreate = () => {
    setForm({
      name: "",
      email: "",
      role: "CASHIER",
      password: "",
    });
    setErrors({});
    setEditingUser(null);
    setIsOpen(true);
  };

  const openEdit = (user: ApiUser) => {
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      password: "",
    });
    setErrors({});
    setEditingUser(user);
    setIsOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setEditingUser(null);
    setIsOpen(false);
  };

  const closeDeleteModal = () => {
    if (isDeletingUser) return;
    setDeletingUser(null);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: { name?: string; email?: string; password?: string } = {};
    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (!form.email.trim() || !form.email.includes("@")) {
      nextErrors.email = "Valid email is required.";
    }
    if (!editingUser && !form.password.trim()) {
      nextErrors.password = "Password is required.";
    } else if (
      !editingUser &&
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(form.password)
    ) {
      nextErrors.password =
        "Password must be 8+ chars with uppercase, lowercase, and a number.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    try {
      if (editingUser) {
        const updated = await api.users.update(editingUser.id, {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
        });
        if (!updated) {
          notifyOperation.error("Update user", "Unknown error occurred");
          return;
        }
        setUsers((prev) =>
          prev.map((entry) => (entry.id === updated.id ? updated : entry))
        );
        notifyOperation.success("User updated");
      } else {
        const created = await api.users.register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          isActive: true,
        });
        setUsers((prev) => [created, ...prev]);
        notifyOperation.success("User created");
      }
      setEditingUser(null);
      setIsOpen(false);
    } catch (error) {
      const errorMsg = handleError("User save", error);
      notifyOperation.error(editingUser ? "Update user" : "Create user", errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;

    setIsDeletingUser(true);
    try {
      const removed = await api.users.remove(deletingUser.id);
      if (!removed) {
        notifyOperation.error("Delete user", "Unknown error occurred");
        return;
      }
      setUsers((prev) => prev.filter((entry) => entry.id !== deletingUser.id));
      notifyOperation.success("User deleted");
      setDeletingUser(null);
    } catch (error) {
      const errorMsg = handleError("User delete", error);
      notifyOperation.error("Delete user", errorMsg);
    } finally {
      setIsDeletingUser(false);
    }
  };

  const handleToggleActive = async (user: ApiUser) => {
    try {
      const updated = await api.users.update(user.id, {
        isActive: !user.isActive,
      });
      setUsers((prev) =>
        prev.map((entry) => (entry.id === user.id ? updated : entry))
      );
      notifyOperation.success(
        `${updated.name} ${updated.isActive ? "activated" : "deactivated"}`
      );
    } catch (error) {
      notifyOperation.error("Update user status", handleError("User status", error));
    }
  };

  const activeUsers = filteredUsers.filter((user) => user.isActive).length;

  return (
    <div className="h-full flex flex-col gap-6">
      <PageHeader
        title="User Management"
        description="Manage staff accounts, roles, and access."
        actions={
          <>
            <SearchField
              value={search}
              onChange={(value) => {
                setSearch(value);
                setCurrentPage(1);
              }}
              placeholder="Search name, email, role"
            />
            <button
              onClick={openCreate}
              className="px-4 py-2 bg-amber-900 text-white rounded-lg text-sm flex items-center gap-2"
            >
              <Plus size={16} />
              Add User
            </button>
          </>
        }
      />

      <div className="flex-1 min-h-0 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <div className="text-xs text-slate-500">
            <p>{filteredUsers.length} users</p>
            <p>{activeUsers} active accounts</p>
          </div>
          <button className="text-xs text-slate-500 flex items-center gap-1">
            <Shield size={14} />
            Access Control
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          {isLoading ? (
            <StatePanel title="Loading users..." />
          ) : error ? (
            <StatePanel
              title={error}
              tone="error"
              actionLabel="Retry"
              onAction={() => void refresh()}
            />
          ) : filteredUsers.length === 0 ? (
            <StatePanel title="No users match the current filters." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {paginatedUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  onEdit={openEdit}
                  onDelete={setDeletingUser}
                  onToggleActive={handleToggleActive}
                />
              ))}
            </div>
          )}
        </div>
        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          startIndex={startIndex}
          endIndex={endIndex}
          totalItems={filteredUsers.length}
          onPageChange={setCurrentPage}
        />
      </div>

      <UserModal
        isOpen={isOpen}
        isSaving={isSaving}
        editingUser={editingUser}
        form={form}
        errors={errors}
        roleOptions={roleOptions}
        onChange={(next) => setForm((prev) => ({ ...prev, ...next }))}
        onClose={closeModal}
        onSubmit={handleSave}
      />

      <ConfirmDeleteModal
        isOpen={!!deletingUser}
        isDeleting={isDeletingUser}
        title="Delete user"
        itemLabel={
          deletingUser
            ? `${deletingUser.name} (${deletingUser.email})`
            : ""
        }
        description="Remove this account from the admin system."
        confirmLabel="Delete User"
        onClose={closeDeleteModal}
        onConfirm={handleDelete}
      />
    </div>
  );
}

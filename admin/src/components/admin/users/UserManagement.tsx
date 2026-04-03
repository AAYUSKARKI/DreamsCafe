import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState, type FormEvent } from "react";
import { Plus, Shield } from "lucide-react";
import type { ApiUser, UserRole } from "../../../types/api";
import { queryKeys } from "../../../lib/queryClient";
import { invalidateAndBroadcast } from "../../../lib/queryBroadcast";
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
  const queryClient = useQueryClient();
  const {
    data: users = [],
    isLoading,
    error,
    refetch,
  } = useQuery<ApiUser[]>({
    queryKey: queryKeys.users.list(),
    queryFn: () => api.users.list(),
    staleTime: 60_000,
  });

  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ApiUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<ApiUser | null>(null);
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

  const syncUserQueries = async () => {
    await invalidateAndBroadcast(queryClient, queryKeys.users.all);
  };

  const saveUserMutation = useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId?: string;
      payload:
        | {
            name: string;
            email: string;
            role: UserRole;
          }
        | {
            name: string;
            email: string;
            password: string;
            role: UserRole;
            isActive: true;
          };
    }) =>
      userId
        ? api.users.update(userId, payload)
        : api.users.register(payload as Parameters<typeof api.users.register>[0]),
    onSuccess: async (savedUser, variables) => {
      queryClient.setQueryData<ApiUser[]>(queryKeys.users.list(), (current) => {
        if (!current) return current;
        if (variables.userId) {
          return current.map((entry) =>
            entry.id === savedUser.id ? savedUser : entry
          );
        }
        return [savedUser, ...current];
      });
      await syncUserQueries();
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (userId: string) => api.users.remove(userId),
    onSuccess: async (removedUser) => {
      queryClient.setQueryData<ApiUser[]>(queryKeys.users.list(), (current) =>
        current?.filter((entry) => entry.id !== removedUser.id)
      );
      await syncUserQueries();
    },
  });

  const toggleUserMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.users.update(id, { isActive }),
    onSuccess: async (updatedUser) => {
      queryClient.setQueryData<ApiUser[]>(queryKeys.users.list(), (current) =>
        current?.map((entry) =>
          entry.id === updatedUser.id ? updatedUser : entry
        )
      );
      await syncUserQueries();
    },
  });

  const isSaving = saveUserMutation.isPending;
  const isDeletingUser = deleteUserMutation.isPending;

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

    try {
      if (editingUser) {
        const updated = await saveUserMutation.mutateAsync({
          userId: editingUser.id,
          payload: {
            name: form.name.trim(),
            email: form.email.trim(),
            role: form.role,
          },
        });
        if (!updated) {
          notifyOperation.error("Update user", "Unknown error occurred");
          return;
        }
        notifyOperation.success("User updated");
      } else {
        await saveUserMutation.mutateAsync({
          payload: {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            role: form.role,
            isActive: true,
          },
        });
        notifyOperation.success("User created");
      }
      setEditingUser(null);
      setIsOpen(false);
    } catch (mutationError) {
      const errorMsg = handleError("User save", mutationError);
      notifyOperation.error(
        editingUser ? "Update user" : "Create user",
        errorMsg
      );
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;

    try {
      const removed = await deleteUserMutation.mutateAsync(deletingUser.id);
      if (!removed) {
        notifyOperation.error("Delete user", "Unknown error occurred");
        return;
      }
      notifyOperation.success("User deleted");
      setDeletingUser(null);
    } catch (mutationError) {
      const errorMsg = handleError("User delete", mutationError);
      notifyOperation.error("Delete user", errorMsg);
    }
  };

  const handleToggleActive = async (user: ApiUser) => {
    try {
      const updated = await toggleUserMutation.mutateAsync({
        id: user.id,
        isActive: !user.isActive,
      });
      notifyOperation.success(
        `${updated.name} ${updated.isActive ? "activated" : "deactivated"}`
      );
    } catch (mutationError) {
      notifyOperation.error(
        "Update user status",
        handleError("User status", mutationError)
      );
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
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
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
            <StatePanel title="Loading users..." tone="loading" />
          ) : error ? (
            <StatePanel
              title={error instanceof Error ? error.message : "Unable to load users."}
              tone="error"
              actionLabel="Retry"
              onAction={() => void refetch()}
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

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus, Search, Shield } from "lucide-react";
import { api } from "../../../services/api";
import type { ApiUser, UserRole } from "../../../types/api";
import UserCard from "./UserCard";
import UserModal from "./UserModal";
import useDebouncedValue from "../../../hooks/useDebouncedValue";

const roleOptions: UserRole[] = ["ADMIN", "CASHIER", "USER"];

export default function UserManagement() {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingUser, setEditingUser] = useState<ApiUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
    let active = true;
    setIsLoading(true);
    setError(null);
    api.users
      .list()
      .then((data) => {
        if (!active) return;
        setUsers(data);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load users", err);
        setError("Unable to load users. Please try again.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const debouncedSearch = useDebouncedValue(search, 200);

  const filteredUsers = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    if (!term) return users;
    return users.filter(
      (user) =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.role.toLowerCase().includes(term)
    );
  }, [users, debouncedSearch]);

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

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: { name?: string; email?: string; password?: string } = {};
    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (!form.email.trim() || !form.email.includes("@")) {
      nextErrors.email = "Valid email is required.";
    }
    if (!editingUser && !form.password.trim()) {
      nextErrors.password = "Password is required.";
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
        if (!updated) return;
        setUsers((prev) =>
          prev.map((entry) => (entry.id === updated.id ? updated : entry))
        );
      } else {
        const created = await api.users.register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          isActive: true,
        });
        setUsers((prev) => [created, ...prev]);
      }
      setEditingUser(null);
      setIsOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (user: ApiUser) => {
    if (!window.confirm(`Delete "${user.name}"?`)) return;
    const removed = await api.users.remove(user.id);
    if (!removed) return;
    setUsers((prev) => prev.filter((entry) => entry.id !== user.id));
  };

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            User Management
          </h2>
          <p className="text-sm text-slate-500">
            Manage staff accounts, roles, and access.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, role"
              className="pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            />
          </div>
          <button
            onClick={openCreate}
            className="px-4 py-2 bg-amber-900 text-white rounded-lg text-sm flex items-center gap-2"
          >
            <Plus size={16} />
            Add User
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <p className="text-xs text-slate-500">
            {filteredUsers.length} users
          </p>
          <button className="text-xs text-slate-500 flex items-center gap-1">
            <Shield size={14} />
            Access Control
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          {isLoading ? (
            <div className="text-center py-12 text-sm text-slate-500">
              Loading users...
            </div>
          ) : error ? (
            <div className="text-center py-12 text-sm text-rose-500">
              {error}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-500">
              No users match the current filters.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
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
    </div>
  );
}

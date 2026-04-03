import type { FormEvent } from "react";
import { Loader, X } from "lucide-react";
import type { UserRole, ApiUser } from "../../../types/api";

interface FormState {
  name: string;
  email: string;
  role: UserRole;
  password: string;
}

interface Props {
  isOpen: boolean;
  isSaving: boolean;
  editingUser: ApiUser | null;
  form: FormState;
  errors: {
    name?: string;
    email?: string;
    password?: string;
  };
  roleOptions: UserRole[];
  onChange: (next: Partial<FormState>) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export default function UserModal({
  isOpen,
  isSaving,
  editingUser,
  form,
  errors,
  roleOptions,
  onChange,
  onClose,
  onSubmit,
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className="flex max-h-[calc(100vh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              {editingUser ? "Edit User" : "Add User"}
            </h3>
            <p className="text-xs text-slate-500">
              {editingUser
                ? "Update staff account details."
                : "Create a new staff account."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Name
            </label>
            <input
              value={form.name}
              onChange={(event) => onChange({ name: event.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              placeholder="Full name"
            />
            {errors.name && (
              <p className="text-xs text-rose-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(event) => onChange({ email: event.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              placeholder="email@dreamscafe.com"
            />
            {errors.email && (
              <p className="text-xs text-rose-600 mt-1">{errors.email}</p>
            )}
          </div>

          {!editingUser && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(event) => onChange({ password: event.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                placeholder="Secure password"
              />
              {errors.password && (
                <p className="text-xs text-rose-600 mt-1">{errors.password}</p>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Role
            </label>
            <select
              value={form.role}
              onChange={(event) =>
                onChange({ role: event.target.value as UserRole })
              }
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
            >
              {roleOptions.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-4 py-4 sm:flex-row sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="flex-1 border border-slate-200 rounded-xl py-2 text-sm font-semibold text-slate-600 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="flex-1 bg-amber-900 hover:bg-amber-800 text-white rounded-xl py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {isSaving && <Loader size={16} className="animate-spin" />}
            {isSaving
              ? "Saving..."
              : editingUser
                ? "Save Changes"
                : "Create User"}
          </button>
        </div>
      </form>
    </div>
  );
}

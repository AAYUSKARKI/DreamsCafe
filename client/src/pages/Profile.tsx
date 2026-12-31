import { useForm } from "react-hook-form";
import { useNavigate, Link, useLocation } from "react-router-dom";
import type { ChangePasswordFormData } from "../types";
import { useChangePassword, useLogout, useUser, getErrorMessage } from "../hooks";
import { SeoHead } from "../components/SeoHead";
import { ArrowLeft, EyeIcon, EyeOffIcon, LogOut, User, Settings } from "lucide-react";
import { useState } from "react";

const Profile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useUser();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChangePasswordFormData>();

  const changePasswordMutation = useChangePassword({
    onSuccess: () => {
      setShowSuccess(true);
      reset();
      setTimeout(() => setShowSuccess(false), 5000);
    },
  });

  const logoutMutation = useLogout({
    onSuccess: () => {
      navigate("/login");
    },
  });

  const onSubmit = (data: ChangePasswordFormData) => {
    changePasswordMutation.mutate(data);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const seoMeta = (
    <SeoHead
      title="My Profile — Dreams Cafe"
      description="Manage your Dreams Cafe account settings and password."
      canonicalPath="/profile"
      noindex
    />
  );

  if (!user) {
    return (
      <>
        {seoMeta}
        <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex flex-col">
          <div className="flex flex-1 items-center justify-center py-12 px-6">
            <div className="layout-content-container flex flex-col max-w-120 w-full bg-white dark:bg-slate-900/50 p-8 rounded-xl shadow-sm border border-primary/5">
              <div className="flex flex-col gap-4 text-center">
                <h1 className="text-slate-900 dark:text-slate-100 text-2xl font-black">
                  Please Sign In
                </h1>
                <p className="text-slate-500 dark:text-slate-400">
                  You need to be signed in to view your profile.
                </p>
                <Link
                  to="/login"
                  rel="nofollow"
                  state={{ from: location.pathname }}
                  className="w-full h-12 rounded-xl bg-primary text-background-dark font-bold text-base hover:bg-primary/90 transition-colors flex items-center justify-center"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {seoMeta}

      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex flex-col">
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
          <div className="layout-container flex h-full grow flex-col">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-primary/20 px-4 py-4">
              <div className="max-w-3xl mx-auto flex items-center justify-between">
                <Link
                  to="/menu"
                  aria-label="Back to menu"
                  className="size-10 flex items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <h1 className="text-xl font-bold">My Profile</h1>
                <div className="size-10"></div>
              </div>
            </header>

            <main className="flex flex-1 py-8 px-4">
              <div className="max-w-3xl mx-auto w-full flex flex-col gap-6">
                {/* User Info Card */}
                <div className="bg-white dark:bg-slate-900/50 rounded-xl shadow-sm border border-primary/10 p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{user.name}</h2>
                      <p className="text-slate-500 dark:text-slate-400">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-primary/10 text-primary text-xs font-semibold rounded-full capitalize">
                        {user.role.toLowerCase()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Change Password Section */}
                <div className="bg-white dark:bg-slate-900/50 rounded-xl shadow-sm border border-primary/10 p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Settings className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-bold">Change Password</h3>
                  </div>

                  <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
                    {/* Error Message */}
                    {changePasswordMutation.isError && (
                      <div
                        role="alert"
                        className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-red-600 dark:text-red-400 text-sm"
                      >
                        {getErrorMessage(changePasswordMutation.error)}
                      </div>
                    )}

                    {/* Success Message */}
                    {showSuccess && (
                      <div
                        role="status"
                        className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 text-green-600 dark:text-green-400 text-sm"
                      >
                        Password changed successfully!
                      </div>
                    )}

                    {/* Current Password Field */}
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="currentPassword"
                        className="text-sm font-medium text-slate-700 dark:text-slate-300"
                      >
                        Current Password
                      </label>
                      <div className="relative">
                        <input
                          type={showCurrentPassword ? "text" : "password"}
                          id="currentPassword"
                          autoComplete="current-password"
                          placeholder="Enter current password"
                          className="w-full h-12 px-4 pr-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                          {...register("currentPassword", {
                            required: "Current password is required",
                          })}
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        >
                          {showCurrentPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.currentPassword && (
                        <span role="alert" className="text-sm text-red-500">
                          {errors.currentPassword.message}
                        </span>
                      )}
                    </div>

                    {/* New Password Field */}
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="newPassword"
                        className="text-sm font-medium text-slate-700 dark:text-slate-300"
                      >
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          id="newPassword"
                          autoComplete="new-password"
                          placeholder="Enter new password"
                          className="w-full h-12 px-4 pr-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                          {...register("newPassword", {
                            required: "New password is required",
                            minLength: {
                              value: 8,
                              message: "Password must be at least 8 characters",
                            },
                            pattern: {
                              value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                              message: "Password must contain uppercase, lowercase, and number",
                            },
                          })}
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        >
                          {showNewPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.newPassword && (
                        <span role="alert" className="text-sm text-red-500">
                          {errors.newPassword.message}
                        </span>
                      )}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={changePasswordMutation.isPending}
                      className="w-full h-12 rounded-xl bg-primary text-background-dark font-bold text-base hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {changePasswordMutation.isPending ? (
                        <>
                          <span className="w-5 h-5 border-2 border-background-dark/30 border-t-background-dark rounded-full animate-spin"></span>
                          Changing...
                        </>
                      ) : (
                        "Change Password"
                      )}
                    </button>
                  </form>
                </div>

                {/* Logout Section */}
                <div className="bg-white dark:bg-slate-900/50 rounded-xl shadow-sm border border-red-100 p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <LogOut className="w-5 h-5 text-red-500" />
                    <h3 className="text-lg font-bold text-red-600 dark:text-red-400">Sign Out</h3>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 mb-4">
                    Sign out of your account on this device.
                  </p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                    className="w-full h-12 rounded-xl border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 font-bold text-base hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {logoutMutation.isPending ? (
                      <>
                        <span className="w-5 h-5 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin"></span>
                        Signing out...
                      </>
                    ) : (
                      <>
                        <LogOut className="w-5 h-5" />
                        Sign Out
                      </>
                    )}
                  </button>
                </div>
              </div>
            </main>

            <footer className="flex items-center justify-center py-6 text-sm text-slate-500 dark:text-slate-400">
              <p>&copy; {new Date().getFullYear()} Dreams Cafe. All rights reserved.</p>
            </footer>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
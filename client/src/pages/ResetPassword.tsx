import { useForm } from "react-hook-form";
import { useNavigate, useParams, Link } from "react-router-dom";
import type { ResetPasswordFormData } from "../types";
import { useResetPassword, getErrorMessage } from "../hooks";
import { Coffee, ArrowLeft, EyeIcon, EyeOffIcon, Loader2 } from "lucide-react";
import { useState } from "react";

const ResetPassword = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>();

  const resetPasswordMutation = useResetPassword({
    onSuccess: () => {
      navigate("/login", { 
        state: { message: "Password reset successful! Please sign in with your new password." } 
      });
    },
  });

  const onSubmit = (data: ResetPasswordFormData) => {
    if (token) {
      resetPasswordMutation.mutate({ token, data });
    }
  };

  if (!token) {
    return (
      <>
        <title>Invalid Token | Dreams Cafe</title>
        <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex flex-col">
          <div className="flex flex-1 items-center justify-center py-12 px-6">
            <div className="layout-content-container flex flex-col max-w-[480px] w-full bg-white dark:bg-slate-900/50 p-8 rounded-xl shadow-sm border border-primary/5">
              <div className="flex flex-col gap-4 text-center">
                <div className="w-16 h-16 mx-auto bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                  <ArrowLeft className="w-8 h-8 text-red-500" />
                </div>
                <h1 className="text-slate-900 dark:text-slate-100 text-2xl font-black">
                  Invalid Reset Link
                </h1>
                <p className="text-slate-500 dark:text-slate-400">
                  This password reset link is invalid or has expired. Please request a new one.
                </p>
                <Link
                  to="/forgot-password"
                  className="w-full h-12 rounded-xl bg-primary text-background-dark font-bold text-base hover:bg-primary/90 transition-colors flex items-center justify-center"
                >
                  Request New Link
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
      <title>Reset Password | Dreams Cafe</title>

      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex flex-col">
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
          <div className="layout-container flex h-full grow flex-col">
            <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-primary/10 px-6 py-4 md:px-40">
              <div className="flex items-center gap-3">
                <div className="size-8 text-primary">
                  <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                    <path d="M24 45.8096C19.6865 45.8096 15.4698 44.5305 11.8832 42.134C8.29667 39.7376 5.50128 36.3314 3.85056 32.3462C2.19985 28.361 1.76794 23.9758 2.60947 19.7452C3.451 15.5145 5.52816 11.6284 8.57829 8.5783C11.6284 5.52817 15.5145 3.45101 19.7452 2.60948C23.9758 1.76795 28.361 2.19986 32.3462 3.85057C36.3314 5.50129 39.7376 8.29668 42.134 11.8833C44.5305 15.4698 45.8096 19.6865 45.8096 24L24 24L24 45.8096Z"></path>
                  </svg>
                </div>
                <h2 className="text-slate-900 dark:text-slate-100 text-xl font-bold leading-tight tracking-tight">
                  Dreams Cafe
                </h2>
              </div>
              <div>
                <a
                  className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
                  href="#"
                >
                  Help Center
                </a>
              </div>
            </header>

            <main className="flex flex-1 items-center justify-center py-12 px-6">
              <div className="layout-content-container flex flex-col max-w-[480px] w-full bg-white dark:bg-slate-900/50 p-8 rounded-xl shadow-sm border border-primary/5">
                <div className="mb-8 overflow-hidden rounded-lg">
                  <div
                    className="w-full h-32 bg-center bg-no-repeat bg-cover bg-primary/10 flex items-center justify-center"
                    data-alt="Interior of a modern minimalist cozy cafe"
                    style={{
                      backgroundImage:
                        'url("https://lh3.googleusercontent.com/aida-public/AB6AXuD8KQJF-sSuI36m5QuZmRMLD2p7JoBHraiZAQfWrdzwONPTX7UNAt4WMXWBJmv6RMl9kAYY_pWrTaKK6IEWOeZKwRkf5jSNZt62uqu_zde-gw-xgnSUCoGaad-mAJaxYyBuD6N8mF86bZ-cB4uD-PxtKiCo_xreiB7YMykYj8GBDOIPlq_5kFfIT_KPh2ataxxgPqDtcBKPNYYgvffQkzuT2VNkkGGI15jTCbOk-5vrNPbhFAlCenB3a9RMyNLhJ0oM59y0CIIuyeGJ")',
                    }}
                  >
                    <div className="bg-black/20 w-full h-full flex items-center justify-center backdrop-blur-[2px]">
                      <span className="text-white text-2xl font-black tracking-widest uppercase">
                        
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 mb-8 text-center">
                  <h1 className="text-slate-900 dark:text-slate-100 text-3xl font-black leading-tight tracking-tight">
                    New Password
                  </h1>
                  <p className="text-slate-500 dark:text-slate-400 text-base font-normal">
                    Enter your new password below
                  </p>
                </div>

                <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
                  {/* Error Message */}
                  {resetPasswordMutation.isError && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-red-600 dark:text-red-400 text-sm">
                      {getErrorMessage(resetPasswordMutation.error)}
                    </div>
                  )}

                  {/* Password Field */}
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="password"
                      className="text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        id="password"
                        placeholder="Enter new password"
                        className="w-full h-12 px-4 pr-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                        {...register("password", {
                          required: "Password is required",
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
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      >
                        {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <span className="text-sm text-red-500">
                        {errors.password.message}
                      </span>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={resetPasswordMutation.isPending}
                    className="w-full h-12 rounded-xl bg-primary text-background-dark font-bold text-base hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {resetPasswordMutation.isPending ? (
                      <>
                        <span className="w-5 h-5 border-2 border-background-dark/30 border-t-background-dark rounded-full animate-spin"></span>
                        Resetting...
                      </>
                    ) : (
                      "Reset Password"
                    )}
                  </button>

                  {/* Back to Login */}
                  <div className="flex flex-col gap-4">
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 text-center">
                      Remember your password?{" "}
                      <Link
                        to="/login"
                        className="text-primary hover:text-primary/80 font-semibold transition-colors"
                      >
                        Sign in
                      </Link>
                    </p>
                  </div>
                </form>
              </div>
            </main>

            <footer className="flex items-center justify-center py-6 text-sm text-slate-500 dark:text-slate-400">
              <p>&copy; 2026 Dreams Cafe. All rights reserved.</p>
            </footer>
          </div>
        </div>
      </div>
    </>
  );
};

export default ResetPassword;

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import { SeoHead } from "../components/SeoHead";
import type { ResetPasswordFormData } from "../types";
import { useResetPassword, getErrorMessage } from "../hooks";

export default function ResetPassword() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<ResetPasswordFormData>();

  const mutation = useResetPassword({
    onSuccess: () =>
      navigate("/login", { state: { message: "Password reset successful! Please sign in." } }),
  });

  const seoMeta = (
    <SeoHead
      title="Reset Password — Dreams Cafe"
      description="Set a new password for your Dreams Cafe account."
      canonicalPath={token ? `/reset-password/${token}` : "/reset-password"}
      noindex
    />
  );

  if (!token) {
    return (
      <>
        {seoMeta}
        <AuthLayout title="Invalid Reset Link" subtitle="Please request a new one.">
          <Link to="/forgot-password" className="block text-center font-semibold text-[#053229]">
            Request a new link
          </Link>
        </AuthLayout>
      </>
    );
  }

  return (
    <>
      {seoMeta}
      <AuthLayout title="New Password" subtitle="Enter your new password below">
        <form noValidate className="flex flex-col gap-5" onSubmit={handleSubmit((data) => mutation.mutate({ token, data }))}>
          {mutation.isError && (
            <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20">
              {getErrorMessage(mutation.error)}
              <Link to="/forgot-password" className="mt-1 block font-semibold underline">
                Request a new link
              </Link>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-medium">New Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className="h-12 w-full rounded-xl border border-[#355E58]/25 bg-[#FFFAF2] px-4 pr-12 focus:outline-none focus:ring-2 focus:ring-[#FE9179]/50 dark:border-[#72B0AB]/30 dark:bg-[#0B4136]"
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 8, message: "Password must be at least 8 characters" },
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                    message: "Use uppercase, lowercase and a number",
                  },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <p className={`text-sm ${errors.password ? "text-red-500" : "text-[#355E58]"}`}>
              {errors.password?.message || "8+ characters with uppercase, lowercase and a number"}
            </p>
          </div>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="h-12 rounded-xl bg-[#053229] font-bold text-[#FFFAF2] disabled:opacity-50"
          >
            {mutation.isPending ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      </AuthLayout>
    </>
  );
}
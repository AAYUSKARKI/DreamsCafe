import { useForm } from "react-hook-form";
import { useNavigate, useLocation, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { SeoHead } from "../components/SeoHead";
import type { ForgotPasswordFormData } from "../types";
import { useForgotPassword, getErrorMessage } from "../hooks";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormData>();

  const mutation = useForgotPassword({
    onSuccess: () =>
      navigate("/login", {
        state: { ...location.state, message: "If this email exists, a reset link has been sent." },
      }),
  });

  return (
    <>
      <SeoHead
        title="Forgot Password — Dreams Cafe"
        description="Request a password reset link for your Dreams Cafe account."
        canonicalPath="/forgot-password"
        noindex
      />
      <AuthLayout title="Forgot Password" subtitle="Enter your email and we'll send you a reset link">
        <form noValidate className="flex flex-col gap-5" onSubmit={handleSubmit((data) => mutation.mutate(data))}>
          {mutation.isError && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20">
              {getErrorMessage(mutation.error)}
            </p>
          )}

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email address" },
              })}
            />
            {errors.email && <span role="alert" className="text-sm text-red-500">{errors.email.message}</span>}
          </div>

          <button type="submit" disabled={mutation.isPending} className="h-12 rounded-xl bg-primary font-bold text-background-dark disabled:opacity-50">
            {mutation.isPending ? "Sending..." : "Send Reset Link"}
          </button>

          <Link to="/login" state={location.state} className="text-center text-sm font-semibold text-primary">
            Back to Sign In
          </Link>
        </form>
      </AuthLayout>
    </>
  );
}
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation, Link, Navigate } from "react-router-dom";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import type { LoginFormData } from "../types";
import { useLogin, useIsAuthenticated, getErrorMessage } from "../hooks";
import { SeoHead } from "../components/SeoHead";

const inputClass =
  "w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { from?: string; message?: string } | null;
  const from = state?.from || "/";
  const isAuthenticated = useIsAuthenticated();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const loginMutation = useLogin({
    onSuccess: () => navigate(from, { replace: true }),
  });

  // Signed-in users don't need this page
  if (isAuthenticated) return <Navigate to={from} replace />;

  return (
    <>
      <SeoHead
        title="Login — Dreams Cafe"
        description="Sign in to your Dreams Cafe account to manage orders and delivery."
        canonicalPath="/login"
        noindex
      />

      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex flex-col">
        <header className="flex items-center justify-between border-b border-primary/10 px-6 py-4 md:px-40">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/Logo.png"
              alt="Dreams Cafe logo"
              className="h-10 w-auto object-contain rounded-md"
            />
            <span className="text-xl font-bold tracking-tight">Dreams Cafe</span>
          </Link>
          <a
            href="tel:+9779707201255"
            className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-primary"
          >
            Call for help
          </a>
        </header>

        <main className="flex flex-1 items-center justify-center py-12 px-6">
          <div className="w-full max-w-120 bg-white dark:bg-slate-900/50 p-8 rounded-xl shadow-sm border border-primary/5">
            <div
              className="mb-8 h-32 rounded-lg bg-primary/10 bg-cover bg-center"
              style={{ backgroundImage: 'url("/login-banner.jpg")' }}
            />

            <div className="mb-8 text-center">
              <h1 className="text-3xl font-black tracking-tight">Welcome Back</h1>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Sign in to order your favourites
              </p>
            </div>

            <form
              noValidate
              className="flex flex-col gap-5"
              onSubmit={handleSubmit((data) => loginMutation.mutate(data))}
            >
              {state?.message && !loginMutation.isError && (
                <div
                  role="status"
                  className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400"
                >
                  {state.message}
                </div>
              )}

              {loginMutation.isError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400"
                >
                  {getErrorMessage(loginMutation.error)}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  aria-invalid={!!errors.email}
                  className={inputClass}
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                />
                {errors.email && (
                  <span role="alert" className="text-sm text-red-500">
                    {errors.email.message}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={!!errors.password}
                    className={`${inputClass} pr-12`}
                    {...register("password", { required: "Password is required" })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="w-5 h-5" />
                    ) : (
                      <EyeIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <span role="alert" className="text-sm text-red-500">
                    {errors.password.message}
                  </span>
                )}
              </div>

              <Link
                to="/forgot-password"
                state={{ from }}
                className="self-end text-sm font-medium text-primary hover:text-primary/80"
              >
                Forgot password?
              </Link>

              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-bold text-background-dark hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loginMutation.isPending ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-background-dark/30 border-t-background-dark" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>

              <p className="text-center text-sm font-medium text-slate-600 dark:text-slate-400">
                Don&apos;t have an account?{" "}
                <Link
                  to="/register"
                  state={location.state}
                  className="font-semibold text-primary hover:text-primary/80"
                >
                  Create one
                </Link>
              </p>
            </form>
          </div>
        </main>

        <footer className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          &copy; {new Date().getFullYear()} Dreams Cafe. All rights reserved.
        </footer>
      </div>
    </>
  );
};

export default Login;
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation, Link, Navigate } from "react-router-dom";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import type { LoginFormData } from "../types";
import { useLogin, useIsAuthenticated, getErrorMessage } from "../hooks";
import { SeoHead } from "../components/SeoHead";

const inputClass =
  "w-full h-12 px-4 rounded-xl border border-[#355E58]/25 dark:border-[#72B0AB]/30 bg-[#FFFAF2] dark:bg-[#0B4136] text-[#053229] dark:text-[#FFFAF2] placeholder:text-[#355E58]/60 dark:placeholder:text-[#BCDDDC]/60 focus:outline-none focus:ring-2 focus:ring-[#FE9179]/50 focus:border-[#355E58] dark:focus:border-[#FE9179] transition-all";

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

      <div className="bg-[#FFEDD1] dark:bg-[#031F19] font-display text-[#053229] dark:text-[#FFFAF2] min-h-screen flex flex-col">
        <header className="flex items-center justify-between border-b border-[#355E58]/15 dark:border-[#72B0AB]/20 px-6 py-4 md:px-40">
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
            className="text-sm font-medium text-[#355E58] dark:text-[#BCDDDC] hover:text-[#053229] dark:hover:text-[#FFFAF2]"
          >
            Call for help
          </a>
        </header>

        <main className="flex flex-1 items-center justify-center py-12 px-6">
          <div className="w-full max-w-120 bg-[#FFFAF2] dark:bg-[#0B4136]/60 p-8 rounded-xl shadow-sm border border-[#355E58]/10 dark:border-[#72B0AB]/20">
            <div
              className="mb-8 h-32 rounded-lg bg-[#053229]/10 bg-cover bg-center"
              style={{ backgroundImage: 'url("/login-banner.jpg")' }}
            />

            <div className="mb-8 text-center">
              <h1 className="text-3xl font-black tracking-tight">Welcome Back</h1>
              <p className="mt-2 text-[#355E58] dark:text-[#BCDDDC]">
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
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#355E58]/70 hover:text-[#053229] dark:text-[#BCDDDC] dark:hover:text-[#FFFAF2]"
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
                className="self-end text-sm font-medium text-[#053229] hover:text-[#053229]/80 dark:text-[#FE9179] dark:hover:text-[#FDC1B4]"
              >
                Forgot password?
              </Link>

              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#053229] font-bold text-[#FFFAF2] hover:bg-[#053229]/90 dark:bg-[#FE9179] dark:text-[#053229] dark:hover:bg-[#FDC1B4] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loginMutation.isPending ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#FFFAF2]/30 border-t-[#FFFAF2] dark:border-[#053229]/30 dark:border-t-[#053229]" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>

              <p className="text-center text-sm font-medium text-[#355E58] dark:text-[#BCDDDC]">
                Don&apos;t have an account?{" "}
                <Link
                  to="/register"
                  state={location.state}
                  className="font-semibold text-[#053229] hover:text-[#053229]/80 dark:text-[#FE9179] dark:hover:text-[#FDC1B4]"
                >
                  Create one
                </Link>
              </p>
            </form>
          </div>
        </main>

        <footer className="py-6 text-center text-sm text-[#355E58] dark:text-[#BCDDDC]">
          &copy; {new Date().getFullYear()} Dreams Cafe. All rights reserved.
        </footer>
      </div>
    </>
  );
};

export default Login;
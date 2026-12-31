import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation, Link, Navigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import type { RegisterFormData } from "../types";
import { useRegister, useIsAuthenticated, getErrorMessage } from "../hooks";
import { SeoHead } from "../components/SeoHead";

const inputClass =
  "w-full pl-12 pr-4 py-3.5 rounded-lg border border-primary/20 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all";
const iconClass = "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400";

const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/menu";
  const isAuthenticated = useIsAuthenticated();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const registerMutation = useRegister({
    onSuccess: () =>
      navigate("/login", {
        state: { from, message: "Account created! Please sign in." },
      }),
  });

  if (isAuthenticated && !registerMutation.isSuccess) {
    return <Navigate to={from} replace />;
  }

  return (
    <>
      <SeoHead
        title="Create Account — Dreams Cafe"
        description="Create a Dreams Cafe account to order food and coffee online in Biratchowk & Koshi Haraicha."
        canonicalPath="/register"
        noindex
      />

      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex flex-col">
        <header className="flex items-center justify-between border-b border-primary/10 px-6 py-4 md:px-10">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/Logo.png"
              alt="Dreams Cafe logo"
              className="h-10 w-auto object-contain rounded-md"
            />
            <span className="text-xl font-bold tracking-tight">Dreams Cafe</span>
          </Link>
          <Link
            to="/login"
            state={{ from }}
            className="rounded-lg border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-bold text-primary hover:bg-primary/20"
          >
            Log In
          </Link>
        </header>

        <main className="flex-1 px-4 py-10">
          <div className="mx-auto w-full max-w-120 space-y-6">
            <div
              className="h-40 rounded-xl bg-primary/10 bg-cover bg-center"
              style={{ backgroundImage: 'url("/register-banner.jpg")' }}
            />

            <div className="text-center space-y-2">
              <h1 className="text-3xl font-black tracking-tight">Create Account</h1>
              <p className="text-slate-500 dark:text-slate-400">
                Sign up to order from Dreams Cafe.
              </p>
            </div>

            <form
              noValidate
              onSubmit={handleSubmit((data) => registerMutation.mutate(data))}
              className="space-y-4"
            >
              {registerMutation.isError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400"
                >
                  {getErrorMessage(registerMutation.error)}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-sm font-semibold">
                  Full Name
                </label>
                <div className="relative">
                  <User className={iconClass} />
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Full Name"
                    className={inputClass}
                    {...register("name", {
                      validate: (v) => v.trim().length > 0 || "Full name is required",
                    })}
                  />
                </div>
                {errors.name && (
                  <p role="alert" className="text-sm text-red-500">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-sm font-semibold">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className={iconClass} />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={inputClass}
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email address",
                      },
                    })}
                  />
                </div>
                {errors.email && (
                  <p role="alert" className="text-sm text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="password" className="text-sm font-semibold">
                  Password
                </label>
                <div className="relative">
                  <Lock className={iconClass} />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    className={`${inputClass} pr-12`}
                    {...register("password", {
                      required: "Password is required",
                      minLength: { value: 8, message: "Password must be at least 8 characters" },
                      pattern: {
                        value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                        message: "Password must contain uppercase, lowercase, and number",
                      },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <p className={`text-sm ${errors.password ? "text-red-500" : "text-slate-500"}`}>
                  {errors.password?.message ||
                    "8+ characters with uppercase, lowercase and a number"}
                </p>
              </div>

              <button
                type="submit"
                disabled={registerMutation.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-4 font-bold text-slate-900 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {registerMutation.isPending ? (
                  "Creating account..."
                ) : (
                  <>
                    Sign Up <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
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

export default Register;
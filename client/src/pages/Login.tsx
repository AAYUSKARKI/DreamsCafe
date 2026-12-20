import { useForm } from "react-hook-form";
import { useNavigate, useLocation, Link } from "react-router-dom";
import type { LoginFormData } from "../types";
import { useLogin, getErrorMessage } from "../hooks";
import { EyeIcon } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const loginMutation = useLogin({
    onSuccess: () => {
      const from = (location.state as { from?: string })?.from || "/";
      navigate(from, { replace: true });
    },
    onError: () => {
      // Error handling is done in the component
    }
  });

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  return (
    <>
      <title>Login | Dreams Cafe</title>

      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex flex-col">
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
          <div className="layout-container flex h-full grow flex-col">
            <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-primary/10 px-6 py-4 md:px-40">
              <Link to="/" className="flex items-center gap-3">
                <div className="size-8 text-primary">
                  <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                    <path d="M24 45.8096C19.6865 45.8096 15.4698 44.5305 11.8832 42.134C8.29667 39.7376 5.50128 36.3314 3.85056 32.3462C2.19985 28.361 1.76794 23.9758 2.60947 19.7452C3.451 15.5145 5.52816 11.6284 8.57829 8.5783C11.6284 5.52817 15.5145 3.45101 19.7452 2.60948C23.9758 1.76795 28.361 2.19986 32.3462 3.85057C36.3314 5.50129 39.7376 8.29668 42.134 11.8833C44.5305 15.4698 45.8096 19.6865 45.8096 24L24 24L24 45.8096Z"></path>
                  </svg>
                </div>
                <h2 className="text-slate-900 dark:text-slate-100 text-xl font-bold leading-tight tracking-tight">
                  Dreams Cafe
                </h2>
              </Link>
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
                    Welcome Back
                  </h1>
                  <p className="text-slate-500 dark:text-slate-400 text-base font-normal">
                    Sign in to enjoy your favorite brew
                  </p>
                </div>

                <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
                  {/* Error Message */}
                  {loginMutation.isError && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-red-600 dark:text-red-400 text-sm">
                      {getErrorMessage(loginMutation.error)}
                    </div>
                  )}

                  {/* Success Message */}
                  {loginMutation.isSuccess && (
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 text-green-600 dark:text-green-400 text-sm">
                      Login successful! Redirecting...
                    </div>
                  )}

                  {/* Email Field */}
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="email"
                      className="text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      placeholder="Enter your email"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                      {...register("email", {
                        required: "Email is required",
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: "Invalid email address",
                        },
                      })}
                    />
                    {errors.email && (
                      <span className="text-sm text-red-500">
                        {errors.email.message}
                      </span>
                    )}
                  </div>

                  {/* Password Field */}
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="password"
                      className="text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        id="password"
                        placeholder="Enter your password"
                        className="w-full h-12 px-4 pr-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                        {...register("password", {
                          required: "Password is required",
                          minLength: {
                            value: 6,
                            message: "Password must be at least 6 characters",
                          },
                        })}
                      />
                      <EyeIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 cursor-pointer hover:text-slate-600 dark:hover:text-slate-300" />
                    </div>
                    {errors.password && (
                      <span className="text-sm text-red-500">
                        {errors.password.message}
                      </span>
                    )}
                  </div>

                  {/* Forgot Password Link */}
                  <div className="flex justify-end">
                    <Link
                      to="/forgot-password"
                      className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loginMutation.isPending}
                    className="w-full h-12 rounded-xl bg-primary text-background-dark font-bold text-base hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loginMutation.isPending ? (
                      <>
                        <span className="w-5 h-5 border-2 border-background-dark/30 border-t-background-dark rounded-full animate-spin"></span>
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
                    <span className="text-sm font-medium text-slate-400">or</span>
                    <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
                  </div>

                  {/* Register Link */}
                  <div className="flex flex-col gap-4">
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 text-center">
                      Don't have an account?{" "}
                      <Link
                        to="/register"
                        className="text-primary hover:text-primary/80 font-semibold transition-colors"
                      >
                        Create one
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

export default Login;
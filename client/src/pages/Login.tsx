import { useForm } from "react-hook-form";
import { useNavigate, useLocation, Link } from "react-router-dom";
import type { LoginFormData } from "../types";
import { useLogin, getErrorMessage, authStorage } from "../hooks";
import { EyeIcon } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || "/menu";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const loginMutation = useLogin({
    onSuccess: (data) => {

      if (data?.data?.accessToken && data?.data?.refreshToken && data?.data?.user) {
        authStorage.setAccessToken(data.data.accessToken);
        authStorage.setRefreshToken(data.data.refreshToken);
        authStorage.setUser(data.data.user);
      }
   
      navigate(from, { replace: true });
    },
    onError: (error) => {
      console.error('[Login] Login failed:', error);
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

                  <div className="flex flex-col gap-2">
                    <label className="text-slate-700 dark:text-slate-200 text-sm font-semibold uppercase tracking-wider">
                      Email Address
                    </label>
                    <input
                      className="form-input flex w-full rounded-lg text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 h-12 px-4 focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-slate-400"
                      placeholder="hello@auracafe.com"
                      type="email"
                      {...register("email", {
                        required: "Email is required",
                        pattern: {
                          value: /^\S+@\S+$/i,
                          message: "Invalid email address",
                        },
                      })}
                    />
                    {errors.email && (
                      <span className="text-red-500 text-sm">{errors.email.message}</span>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <label className="text-slate-700 dark:text-slate-200 text-sm font-semibold uppercase tracking-wider">
                        Password
                      </label>
                      <a className="text-xs font-semibold text-primary hover:underline" href="#">
                        Forgot Password?
                      </a>
                    </div>
                    <div className="relative flex items-center">
                      <input
                        className="form-input flex w-full rounded-lg text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 h-12 px-4 pr-12 focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-slate-400"
                        placeholder="••••••••"
                        type="password"
                        {...register("password", {
                          required: "Password is required",
                          minLength: {
                            value: 6,
                            message: "Password must be at least 6 characters",
                          },
                        })}
                      />
                      <button
                        className="absolute right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-xl"><EyeIcon/></span>
                      </button>
                    </div>
                    {errors.password && (
                      <span className="text-red-500 text-sm">{errors.password.message}</span>
                    )}
                  </div>

                  <button
                    className="w-full bg-primary hover:bg-primary/90 text-slate-900 font-bold py-3 rounded-lg shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    type="submit"
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </button>

                  <div className="relative flex items-center py-2">
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                    <span className="flex-shrink mx-4 text-slate-400 text-xs font-medium uppercase tracking-widest">
                      or
                    </span>
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                  </div>

                  <button
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-3"
                    type="button"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        fill="#4285F4"
                      ></path>
                      <path
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        fill="#34A853"
                      ></path>
                      <path
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        fill="#FBBC05"
                      ></path>
                      <path
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        fill="#EA4335"
                      ></path>
                    </svg>
                    Login with Google
                  </button>
                </form>

                <div className="mt-10 text-center">
                  <p className="text-slate-500 dark:text-slate-400 text-sm">
                    Don't have an account?{" "}
                    <Link className="text-primary font-bold hover:underline" to="/register" state={{ from: location.state }}>
                      Register
                    </Link>
                  </p>
                </div>
              </div>
            </main>

            <footer className="px-6 py-8 md:px-40 border-t border-primary/10">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="text-slate-400 text-xs">© 2024 Aura Cafe. All rights reserved.</p>
                <div className="flex gap-6">
                  <a className="text-slate-400 hover:text-primary text-xs transition-colors" href="#">
                    Privacy Policy
                  </a>
                  <a className="text-slate-400 hover:text-primary text-xs transition-colors" href="#">
                    Terms of Service
                  </a>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
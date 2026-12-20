import { useForm } from "react-hook-form";
import { useNavigate, useLocation, Link } from "react-router-dom";
import type { RegisterFormData } from "../types";
import { useRegister, getErrorMessage } from "../hooks";
import { ArrowRight, Coffee, Lock, Mail, User } from "lucide-react";

const DreamsCafeRegister = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || "/menu";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const registerMutation = useRegister({
    onSuccess: () => {
      // Redirect to login with the from state preserved
      navigate("/login", { state: { from } });
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen">
      <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark overflow-x-hidden">
        <div className="layout-container flex h-full grow flex-col">

          {/* Header */}
          <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-primary/10 px-6 py-4 md:px-10">
            <div className="flex items-center gap-3">
              <div className="text-primary">
                <span className="material-symbols-outlined text-4xl">
                  <Coffee/>
                </span>
              </div>
              <h2 className="text-slate-900 dark:text-slate-100 text-xl font-bold leading-tight tracking-tight">
                DreamsCafe
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <span className="hidden md:inline text-sm text-slate-600 dark:text-slate-400">
                Already have an account?
              </span>
              <Link to="/login" state={{ from }} className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-lg h-10 px-4 bg-primary/10 text-primary border border-primary/20 text-sm font-bold transition-colors hover:bg-primary/20">
                <span className="truncate">Log In</span>
              </Link>
            </div>
          </header>

          <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
            <div className="w-full max-w-[480px] space-y-8">

              {/* Hero Image */}
              <div className="@container">
                <div className="rounded-xl overflow-hidden shadow-sm">
                  <div
                    className="w-full bg-center bg-no-repeat bg-cover flex flex-col justify-end min-h-[180px]"
                    style={{
                      backgroundImage:
                        'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCr0TvTNuwsLbesyn2rYeQ5_u2Me9AmzzpJKQ0kelDeP0le5_y46KM2c-2b0PK_UlvHadqree212cuebmWiNLMEtYYuXiTOv9RuQ7A3hj-kREZZdJWvLG4VT7lFupgnRkEe6G3VnY2lEIye9D-MSxo37pVVlWgaHuu9dMJ7hhRyBL0fLzoU_q_Ju3WjvJRCafC_eXgnllP2GEyqAG7qE8WkgFw855C601WzPRSXyut1OtWiFNWOofLo_CJXHRTOJFmy1nqjMiodN2Gs")',
                    }}
                  >
                    <div className="bg-gradient-to-t from-black/60 to-transparent p-6">
                      <p className="text-white text-lg font-medium">
                        Elevate your daily ritual.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Heading */}
              <div className="text-center space-y-2">
                <h1 className="text-slate-900 dark:text-slate-100 text-3xl font-black tracking-tight">
                  Create Account
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-base">
                  Join DreamsCafe for exclusive rewards and curated brewing
                  guides.
                </p>
              </div>

              {/* Registration Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Error Message */}
                {registerMutation.isError && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-red-600 dark:text-red-400 text-sm">
                    {getErrorMessage(registerMutation.error)}
                  </div>
                )}

                {/* Full Name */}
                <div className="flex flex-col gap-2">
                  <label className="text-slate-700 dark:text-slate-300 text-sm font-semibold">
                    Full Name
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                     <User/>
                    </span>

                    <input
                      {...register("name", { required: "Full name is required" })}
                      className="w-full pl-12 pr-4 py-3.5 rounded-lg border border-primary/20 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all placeholder:text-slate-400"
                      placeholder="Full Name"
                      type="text"
                    />

                    {errors.name && (
                      <p className="text-red-500 text-sm mt-1">
                        {(errors.name as { message?: string }).message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div className="flex flex-col gap-2">
                  <label className="text-slate-700 dark:text-slate-300 text-sm font-semibold">
                    Email Address
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Mail size={20} />
                    </span>

                    <input
                      {...register("email", {
                        required: "Email is required",
                      })}
                      className="w-full pl-12 pr-4 py-3.5 rounded-lg border border-primary/20 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all placeholder:text-slate-400"
                      placeholder="alex@example.com"
                      type="email"
                    />

                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">
                        {(errors.email as { message?: string }).message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Password */}
                <div className="flex flex-col gap-2">
                  <label className="text-slate-700 dark:text-slate-300 text-sm font-semibold">
                    Password
                  </label>

                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Lock/>
                    </span>

                    <input
                      {...register("password", {
                        required: "Password is required",
                        minLength: {
                          value: 6,
                          message: "Password must be at least 6 characters",
                        },
                      })}
                      className="w-full pl-12 pr-4 py-3.5 rounded-lg border border-primary/20 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all placeholder:text-slate-400"
                      placeholder="Create a strong password"
                      type="password"
                    />

                    {errors.password && (
                      <p className="text-red-500 text-sm mt-1">
                        {(errors.password as { message?: string }).message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-slate-900 font-bold py-4 rounded-lg shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating account...
                    </>
                  ) : (
                    <>
                      <span>Sign Up</span>
                      <span className="material-symbols-outlined">
                        <ArrowRight/>
                      </span>
                    </>
                  )}
                </button>

                {/* Divider */}
                <div className="relative flex py-4 items-center">
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                  <span className="flex-shrink mx-4 text-slate-400 text-sm uppercase tracking-widest font-medium">
                    or
                  </span>
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                </div>

                {/* Google */}
                <button
                  type="button"
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-3.5 rounded-lg transition-all flex items-center justify-center gap-3"
                >
                  <span>Continue with Google</span>
                </button>
              </form>

              {/* Terms */}
              <p className="text-center text-xs text-slate-500 dark:text-slate-400 px-4">
                By signing up, you agree to our{" "}
                <a className="text-primary hover:underline font-medium" href="#">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a className="text-primary hover:underline font-medium" href="#">
                  Privacy Policy
                </a>
                .
              </p>
            </div>
          </main>

          {/* Footer */}
          <footer className="p-10 flex flex-col items-center gap-4">
            <div className="flex gap-6 text-slate-400">
              <span className="material-symbols-outlined cursor-pointer hover:text-primary transition-colors">
                language
              </span>
              <span className="material-symbols-outlined cursor-pointer hover:text-primary transition-colors">
                nest_eco_leaf
              </span>
              <span className="material-symbols-outlined cursor-pointer hover:text-primary transition-colors">
                share
              </span>
            </div>

            <p className="text-slate-400 text-sm">
              © 2024 DreamsCafe. Brewed with passion.
            </p>
          </footer>

        </div>
      </div>
    </div>
  );
};

export default DreamsCafeRegister;
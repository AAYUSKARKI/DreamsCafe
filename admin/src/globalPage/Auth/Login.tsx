import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, type Role } from "../../contexts/AuthContext";

export default function Login() {
  const [role, setRole] = useState<Role>("cashier");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { user, login } = useAuth();

  useEffect(() => {
    if (user) {
      if (user.role === "admin") navigate("/admin", { replace: true });
      else navigate("/cashier", { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    login(role);

    if (role === "admin") navigate("/admin", { replace: true });
    else navigate("/cashier", { replace: true });
  };

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-800 dark:text-slate-100 min-h-screen flex flex-col">
      
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 px-6 py-4 lg:px-10 bg-white dark:bg-background-dark shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-primary text-white p-2 rounded-lg flex items-center justify-center shadow">
            <span className="material-symbols-outlined">coffee</span>
          </div>
          <h2 className="text-primary text-lg font-bold tracking-tight">
            Dreams Cafe
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Terminal #042
          </span>

          <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary">
              sensors
            </span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden">

            {/* Hero */}
            <div className="h-32 bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-5xl">
                Dreams Cafe
              </span>
            </div>

            <div className="p-8">

              {/* Title */}
              <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                  Welcome Back
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                  Please sign in to your station
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Role */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Access Level
                  </label>

                  <div className="relative">
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as Role)}
                      className="w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-700 dark:text-white focus:ring-2 focus:ring-primary focus:border-primary outline-none transition"
                    >
                      <option value="cashier">Cashier</option>
                      <option value="admin">System Admin</option>
                    </select>

                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <span className="material-symbols-outlined text-slate-400">
                        unfold_more
                      </span>
                    </div>
                  </div>
                </div>

                {/* Username */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Employee ID / Email
                  </label>

                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      person
                    </span>

                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. j.doe@mocha.com"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg pl-10 pr-4 py-3 text-slate-700 dark:text-white focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">

                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Pin / Password
                    </label>

                    <a
                      href="#"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Forgot?
                    </a>
                  </div>

                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      lock
                    </span>

                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg pl-10 pr-10 py-3 text-slate-700 dark:text-white focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary"
                    >
                      <span className="material-symbols-outlined">
                        {showPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Login */}
                <button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-lg shadow-lg transition active:scale-[0.98]"
                >
                  Start Shift
                </button>
              </form>
            </div>

            {/* Footer */}
            <div className="px-8 pb-8 flex justify-center gap-6 text-sm">
              <button className="flex items-center gap-2 text-slate-500 hover:text-primary">
                <span className="material-symbols-outlined text-lg">
                  language
                </span>
                English
              </button>

              <button className="flex items-center gap-2 text-slate-500 hover:text-primary">
                <span className="material-symbols-outlined text-lg">
                  help
                </span>
                Support
              </button>
            </div>
          </div>

          <div className="mt-8 text-center text-slate-400 text-xs uppercase tracking-widest">
            v2.4.1 Build 2023-A • Connected to Secure Node
          </div>
        </div>
      </main>
    </div>
  );
}
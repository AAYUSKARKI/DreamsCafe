import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { CoffeeIcon, Eye, EyeClosed, Loader, Lock, Mail } from "lucide-react";
import { toast } from "react-toastify";
import image from "../../assets/Logo.png";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const { user, login } = useAuth();

  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/cashier/menu", { replace: true });
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await login(username, password);
      toast.success("Login successful");
    } catch(error:any) {
      const message =
      error?.response?.data?.message || "Something went wrong";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-800 dark:text-slate-100 min-h-screen flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 lg:px-10 dark:bg-background-dark shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-amber-900 p-2 rounded-lg flex items-center justify-center shadow">
            <CoffeeIcon />
          </div>
          <h2 className="text-amber-900 text-lg font-bold tracking-tight">
            Dreams Cafe
          </h2>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-4xl">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
            <div className="flex gap-4 p-8">
              <div className="w-full max-w-md bg-amber-800">
                <div className="text-center flex flex-col justify-center items-center h-full ">
                  {/* <div className="h-full bg-amber-200 text-amber-900 flex items-center justify-center"> */}
                    {/* <CoffeeIcon className="size-15" /> */}
                    <img src={image} alt="Dreams Cafe Logo" className="h-80  w-full object-cover"/>
                  {/* </div> */}
                  {/* <h1 className="text-4xl font-bold text-amber-900">
                    Welcome Back
                  </h1> */}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <p className="text-amber-900 font-bold text-md mt-1">
                  Please sign in to your account (Admin/Cashier)
                </p>
                <div className="space-y-2 relative">
                  <label className="block text-sm font-semibold text-amber-900">
                    Email
                  </label>

                  <input
                    type="email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. admin@dreamscafe.com"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 pl-9 py-2 text-slate-700 focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    required
                  />
                  <span className="absolute left-3 top-1/2  text-slate-400">
                    <Mail />
                  </span>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-amber-900">
                    Password
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      required
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="********"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg  py-2 px-10 text-slate-700 focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <Lock />
                    </span>

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary"
                    >
                      {showPassword ? <EyeClosed /> : <Eye />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-amber-900 hover:bg-amber-800 text-white rounded-md py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {isSubmitting && <Loader size={16} className="animate-spin" />}
                  {isSubmitting ? "Signing in..." : "Login"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

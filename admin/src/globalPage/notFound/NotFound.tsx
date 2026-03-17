import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
      <div className="max-w-md text-center space-y-4">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-400">
          404
        </p>
        <h1 className="text-2xl font-semibold text-slate-900">
          Page not found
        </h1>
        <p className="text-sm text-slate-500">
          The page you are looking for doesn&apos;t exist or was moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800"
          >
            Go to login
          </Link>
          <Link
            to="/"
            className="px-4 py-2 text-sm font-semibold rounded-lg border border-slate-200 text-slate-600 hover:bg-white"
          >
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

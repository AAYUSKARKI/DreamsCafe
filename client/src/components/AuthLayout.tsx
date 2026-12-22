import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export default function AuthLayout({ title, subtitle, children }: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex flex-col">
      <title>{`${title} | Dreams Cafe`}</title>

      <header className="flex items-center justify-between border-b border-primary/10 px-6 py-4 md:px-40">
        <Link to="/" className="flex items-center gap-3">
          <img src="/Logo.png" alt="" className="h-10 w-auto rounded-md object-contain" />
          <span className="text-xl font-bold tracking-tight">Dreams Cafe</span>
        </Link>
        <a href="tel:+9779707201255" className="text-sm font-medium hover:text-primary">Call for help</a>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-120 rounded-xl border border-primary/5 bg-white p-8 shadow-sm dark:bg-slate-900/50">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-black tracking-tight">{title}</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>

      <footer className="py-6 text-center text-sm text-slate-500">
        &copy; {new Date().getFullYear()} Dreams Cafe. All rights reserved.
      </footer>
    </div>
  );
}
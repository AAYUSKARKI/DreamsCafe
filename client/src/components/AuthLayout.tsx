import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export default function AuthLayout({ title, subtitle, children }: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-[#FFEDD1] dark:bg-[#031F19] font-display text-[#053229] dark:text-[#FFFAF2] min-h-screen flex flex-col">
      <title>{`${title} | Dreams Cafe`}</title>

      <header className="flex items-center justify-between border-b border-[#355E58]/15 px-6 py-4 md:px-40">
        <Link to="/" className="flex items-center gap-3">
          <img src="/Logo.png" alt="" className="h-10 w-auto rounded-md object-contain" />
          <span className="text-xl font-bold tracking-tight">Dreams Cafe</span>
        </Link>
        <a href="tel:+9779707201255" className="text-sm font-medium hover:text-[#053229]">Call for help</a>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-120 rounded-xl border border-[#355E58]/10 bg-[#FFFAF2] p-8 shadow-sm dark:bg-[#0B4136]/60">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-black tracking-tight">{title}</h1>
            <p className="mt-2 text-[#355E58] dark:text-[#BCDDDC]">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>

      <footer className="py-6 text-center text-sm text-[#355E58]">
        &copy; {new Date().getFullYear()} Dreams Cafe. All rights reserved.
      </footer>
    </div>
  );
}
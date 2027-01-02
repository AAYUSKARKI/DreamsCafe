import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { Header, Footer } from '../components';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFEDD1] dark:bg-[#031F19] text-[#053229] dark:text-[#FFFAF2]">
      <SeoHead
        title="Page Not Found — Dreams Cafe"
        description="The page you requested could not be found. Browse the Dreams Cafe menu in Biratchowk & Koshi Haraicha."
        canonicalPath="/404"
        noindex
      />
      <Header variant="menu" />
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-[#053229]">404</p>
        <h1 className="mt-2 text-4xl font-black">Page not found</h1>
        <p className="mt-3 max-w-md text-[#355E58] dark:text-[#BCDDDC]">
          We couldn&apos;t find that page. Head back home or explore our menu.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/"
            className="rounded-full bg-[#053229] px-6 py-3 text-sm font-bold text-slate-950 hover:brightness-110 transition"
          >
            Go Home
          </Link>
          <Link
            to="/menu"
            className="rounded-full border border-primary/30 px-6 py-3 text-sm font-bold hover:bg-[#053229]/10 transition"
          >
            Browse Menu
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
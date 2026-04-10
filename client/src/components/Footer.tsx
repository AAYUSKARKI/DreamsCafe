import { Link } from 'react-router-dom';
import { Coffee } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-background-light dark:bg-background-dark px-6 md:px-20 py-12 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="size-6 flex items-center justify-center bg-primary rounded-md text-background-dark">
              <Coffee className="w-3.5 h-3.5" />
            </div>
            <span className="text-lg font-black">Dreams Cafe</span>
          </Link>
        </div>
        <div className="flex flex-col items-center gap-2 text-sm text-slate-500">
          <p className="font-medium">Nagarpalika Xeu, Purano Yamaha Showroom, Biratchowk, Morang, Nepal</p>
          <p>Restaurant: 9814322905 | Delivery: 9707201255 / 9815356356</p>
        </div>
        <div className="flex gap-8 text-sm font-medium text-slate-500">
          <a className="hover:text-primary transition-colors" href="#">Instagram</a>
          <a className="hover:text-primary transition-colors" href="#">Twitter</a>
          <a className="hover:text-primary transition-colors" href="#">Facebook</a>
        </div>
        <p className="text-sm text-slate-400">© 2026 Dreams Cafe. All rights reserved.</p>
      </div>
    </footer>
  );
}

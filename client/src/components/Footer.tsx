import { Link } from 'react-router-dom';
import { Coffee } from 'lucide-react';
import { useLang } from '../hooks/useLang';

export default function Footer() {
  const { t } = useLang();

  return (
    <footer className="bg-[#16131A] px-5 py-12 pb-28 text-white md:pb-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-[#D81E3F] to-[#FF7A1A]">
            <Coffee className="w-5 h-5" />
          </span>
          <span className="text-xl font-extrabold">Dreams Cafe</span>
        </Link>

        <div className="space-y-2 text-sm text-white/70">
          <p className="font-medium text-white">Nagarpalika Xeu, Purano Yamaha Showroom, Biratchowk, Morang, Nepal</p>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Biratchowk%2C+Morang%2C+Nepal"
            target="_blank"
            rel="noreferrer"
            className="inline-block font-semibold text-[#FFB15C]"
          >
            {t('बाटो हेर्नुहोस्', 'Get directions')} ↗
          </a>
          <p>
            {t('रेस्टुरेन्ट', 'Restaurant')}: <a href="tel:+9779814322905" className="hover:text-white">9814322905</a>
          </p>
          <p>
            {t('डेलिभरी', 'Delivery')}: <a href="tel:+9779707201255" className="hover:text-white">9707201255</a>
            {' / '}
            <a href="tel:+9779815356356" className="hover:text-white">9815356356</a>
          </p>
        </div>

        <div className="flex gap-6 text-sm font-medium text-white/70">
          <a className="hover:text-[#FFB15C] transition-colors" href="#">Instagram</a>
          <a className="hover:text-[#FFB15C] transition-colors" href="#">Twitter</a>
          <a className="hover:text-[#FFB15C] transition-colors" href="#">Facebook</a>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-6 text-sm text-white/40">
        © {new Date().getFullYear()} Dreams Cafe. All rights reserved.
      </p>
    </footer>
  );
}
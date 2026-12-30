import { Link } from 'react-router-dom';
import { Coffee } from 'lucide-react';
import { useLang } from '../hooks/useLang';

// Full URL with Place ID so "Get directions" opens the Dreams Cafe profile
const MAPS_DIRECTIONS_URL =
  'https://www.google.com/maps/place/Dreams+cafe/@26.668611,87.385787,21z/data=!4m6!3m5!1s0x39ef650002865b97:0x2ea33ca11b3bef4!8m2!3d26.66861!4d87.3857873!16s%2Fg%2F11_1jb9btq?hl=en';

// Swap with the official Google Maps -> Share -> Embed a map URL if needed
const MAPS_EMBED_URL =
  'https://www.google.com/maps?q=Dreams+cafe,+Koshi+Haraicha&ll=26.66861,87.3857873&hl=en&z=17&output=embed';

export default function Footer() {
  const { t } = useLang();

  return (
    <footer className="bg-[#16131A] px-5 py-12 pb-28 text-white md:pb-12">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Brand & Quick Navigation */}
        <div className="space-y-4 lg:col-span-3">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-linear-to-br from-[#D81E3F] to-[#FF7A1A]">
              <Coffee className="h-5 w-5" />
            </span>
            <span className="text-xl font-extrabold">Dreams Cafe</span>
          </Link>
          <p className="text-sm text-white/70">
            {t(
              'कोशी हरैचा र विराटचौक क्षेत्रमा ताजा कफी, खाजा, मुख्य परिकार र डेलिभरी।',
              'Fresh coffee, snacks, mains, desserts, and local delivery in Koshi Haraicha & Biratchowk.'
            )}
          </p>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-4 text-sm font-medium text-white/80"
          >
            <Link to="/" className="hover:text-[#FFB15C] transition-colors">
              {t('गृहपृष्ठ', 'Home')}
            </Link>
            <Link to="/menu" className="hover:text-[#FFB15C] transition-colors">
              {t('मेनु', 'Menu')}
            </Link>
            <Link to="/track" className="hover:text-[#FFB15C] transition-colors">
              {t('अर्डर ट्र्याक', 'Track Order')}
            </Link>
          </nav>
        </div>

        {/* NAP, Hours & Social Links */}
        <div className="space-y-3 text-sm text-white/75 lg:col-span-4">
          <address className="not-italic space-y-1.5">
            <p className="font-semibold text-white">
              M99P+C8V, Ward 12, Koshi Haraicha, Morang, Nepal
            </p>
            <p className="text-xs text-white/60">
              Nagarpalika Xeu, Purano Yamaha Showroom, Biratchowk
            </p>
          </address>

          <p>
            <span className="font-medium text-white">{t('समय', 'Hours')}: </span>
            {t('हरेक दिन बिहान ८:०० – राति ९:००', 'Daily 8:00 AM – 9:00 PM')}
          </p>

          <div className="space-y-1">
            <p>
              {t('रेस्टुरेन्ट', 'Restaurant')}:{' '}
              <a href="tel:+9779814322905" className="hover:text-white">
                +977 9814322905
              </a>
            </p>
            <p>
              {t('डेलिभरी', 'Delivery')}:{' '}
              <a href="tel:+9779707201255" className="hover:text-white">
                +977 9707201255
              </a>
              {' / '}
              <a href="tel:+9779815356356" className="hover:text-white">
                +977 9815356356
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1 font-medium text-white/80">
            <a
              href="https://www.facebook.com/profile.php?id=61586899421688"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FFB15C] transition-colors"
            >
              Facebook
            </a>
            <a
              href="https://www.tiktok.com/@beansworld_00"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FFB15C] transition-colors"
            >
              TikTok
            </a>
            <a
              href={MAPS_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#FFB15C] hover:underline"
            >
              {t('बाटो हेर्नुहोस्', 'Get directions')} ↗
            </a>
          </div>
        </div>

        {/* Direct Embedded Map */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
            <iframe
              title="Dreams Cafe location map in Koshi Haraicha, Morang"
              src={MAPS_EMBED_URL}
              className="h-52 w-full border-0"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </div>

      <p className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-6 text-sm text-white/40">
        © {new Date().getFullYear()} Dreams Cafe. All rights reserved.
      </p>
    </footer>
  );
}

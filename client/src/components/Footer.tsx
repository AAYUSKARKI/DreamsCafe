import { Link } from 'react-router-dom';
import { Coffee } from 'lucide-react';

// Full URL with Place ID so "Get directions" opens the Dreams Cafe profile
const MAPS_DIRECTIONS_URL =
  'https://www.google.com/maps/place/Dreams+cafe/@26.668611,87.385787,21z/data=!4m6!3m5!1s0x39ef650002865b97:0x2ea33ca11b3bef4!8m2!3d26.66861!4d87.3857873!16s%2Fg%2F11_1jb9btq?hl=en';

// Swap with the official Google Maps -> Share -> Embed a map URL if needed
const MAPS_EMBED_URL =
  'https://www.google.com/maps?q=Dreams+cafe,+Koshi+Haraicha&ll=26.66861,87.3857873&hl=en&z=17&output=embed';

export default function Footer() {
  return (
    <footer className="bg-[#053229] px-5 py-12 pb-28 text-[#FFFAF2] md:pb-12">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Brand & Quick Navigation */}
        <div className="space-y-4 lg:col-span-3">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/Logo.png"
              alt="Dreams Cafe logo"
              className="size-10 shrink-0 rounded-full border border-[#72B0AB]/40 bg-[#FFFAF2] object-cover"
            />
            <span className="text-xl font-extrabold text-[#FFFAF2]">Dreams Cafe</span>
          </Link>
          <p className="text-sm text-[#FFEDD1]/75">
            Fresh coffee, snacks, mains, desserts, and local delivery in Koshi Haraicha &amp; Biratchowk.
          </p>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-4 text-sm font-medium text-[#BCDDDC]"
          >
            <Link to="/" className="transition-colors hover:text-[#FDC1B4]">
              Home
            </Link>
            <Link to="/menu" className="transition-colors hover:text-[#FDC1B4]">
              Menu
            </Link>
            <Link to="/track" className="transition-colors hover:text-[#FDC1B4]">
              Track Order
            </Link>
          </nav>
        </div>

        {/* NAP, Hours & Social Links */}
        <div className="space-y-3 text-sm text-[#FFEDD1]/80 lg:col-span-4">
          <address className="space-y-1.5 not-italic">
            <p className="font-semibold text-[#FFFAF2]">
              Dreams Cafe, Koshi Haraicha, Ward 12, Morang, Nepal
            </p>
            <p className="text-xs text-[#BCDDDC]/75">
              Nagarpalika Xeu, Purano Yamaha Showroom, Biratchowk
            </p>
          </address>

          <p>
            <span className="font-medium text-[#FFFAF2]">Hours: </span>
            Daily 8:00 AM – 9:00 PM
          </p>

          <div className="space-y-1">
            <p>
              <Coffee className="mr-1.5 inline size-4 text-[#FE9179]" aria-hidden="true" />
              Restaurant:{' '}
              <a href="tel:+9779814322905" className="transition-colors hover:text-[#FDC1B4]">
                +977 9814322905
              </a>
            </p>
            <p>
              Delivery:{' '}
              <a href="tel:+9779707201255" className="transition-colors hover:text-[#FDC1B4]">
                +977 9707201255
              </a>{' '}
              /{' '}
              <a href="tel:+9779815356356" className="transition-colors hover:text-[#FDC1B4]">
                +977 9815356356
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1 font-medium text-[#BCDDDC]">
            <a
              href="https://www.facebook.com/profile.php?id=61586899421688"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#FDC1B4]"
            >
              Facebook
            </a>
            <a
              href="https://www.tiktok.com/@beansworld_00"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#FDC1B4]"
            >
              TikTok
            </a>
            <a
              href={MAPS_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#FE9179] hover:text-[#FDC1B4] hover:underline"
            >
              Get directions ↗
            </a>
          </div>
        </div>

        {/* Direct Embedded Map */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-[#72B0AB]/25 bg-[#FFFAF2]/5">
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

      <p className="mx-auto mt-10 max-w-7xl border-t border-[#72B0AB]/20 pt-6 text-sm text-[#BCDDDC]/65">
        © {new Date().getFullYear()} Dreams Cafe. All rights reserved.
      </p>
    </footer>
  );
}
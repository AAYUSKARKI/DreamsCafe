import { useEffect } from 'react';

const SITE_URL = 'https://dreamscafe.com.np';
const DEFAULT_IMAGE = `${SITE_URL}/Logo.png`;
const ROUTE_JSON_LD_ATTR = 'data-seo-route-jsonld';

export interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  noindex?: boolean;
  ogType?: 'website' | 'product';
  image?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  canonicalPath = '/',
  noindex = false,
  ogType = 'website',
  image = DEFAULT_IMAGE,
  jsonLd,
}: SeoHeadProps) {
  useEffect(() => {
    const normalizedPath = canonicalPath.startsWith('/')
      ? canonicalPath
      : `/${canonicalPath}`;
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;
    const resolvedImage = image.startsWith('http') ? image : `${SITE_URL}${image}`;

    document.title = title;

    upsertMeta('name', 'description', description);
    upsertMeta(
      'name',
      'robots',
      noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
    );

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:image', resolvedImage);

    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', resolvedImage);

    let canonicalEl = document.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalUrl;

    // Replace only route-level JSON-LD so static CafeOrCoffeeShop schema stays intact
    document
      .querySelectorAll(`script[${ROUTE_JSON_LD_ATTR}="true"]`)
      .forEach((node) => node.remove());

    if (jsonLd) {
      const blocks = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      for (const block of blocks) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute(ROUTE_JSON_LD_ATTR, 'true');
        script.textContent = JSON.stringify(block);
        document.head.appendChild(script);
      }
    }

    return () => {
      document
        .querySelectorAll(`script[${ROUTE_JSON_LD_ATTR}="true"]`)
        .forEach((node) => node.remove());
    };
  }, [title, description, canonicalPath, noindex, ogType, image, jsonLd]);

  return null;
}
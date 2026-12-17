import { useEffect, useState } from 'react';

type Lang = 'np' | 'en';
const KEY = 'dc-lang';
const EVENT = 'dc-lang-change';

const read = (): Lang => {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'np';
  } catch {
    return 'np';
  }
};

// Shared Nepali/English choice for Home, Header and Footer
export function useLang() {
  const [lang, setLang] = useState<Lang>(read);

  useEffect(() => {
    const sync = (e: Event) => setLang((e as CustomEvent<Lang>).detail);
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  const toggleLang = () => {
    const next: Lang = lang === 'np' ? 'en' : 'np';
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage blocked: still switch for this visit */
    }
    window.dispatchEvent(new CustomEvent(EVENT, { detail: next }));
  };

  const t = (np: string, en: string) => (lang === 'np' ? np : en);
  return { t, toggleLang };
}
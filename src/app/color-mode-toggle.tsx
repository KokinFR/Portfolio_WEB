'use client';

import { useEffect, useState } from 'react';
import { COLOR_MODE_COOKIE, readColorMode } from '@/lib/color-mode';
import type { Locale } from '@/lib/seasons';

export function ColorModeToggle({ locale }: { locale: Locale }) {
  const [dark, setDark] = useState<boolean>();
  const label = locale === 'en' ? 'Dark theme' : 'Tema escuro';

  useEffect(() => {
    const preference = matchMedia('(prefers-color-scheme: dark)');
    const read = () => {
      const manual = readColorMode(document.documentElement.dataset.colorMode);
      setDark(manual ? manual === 'dark' : preference.matches);
    };
    const frame = requestAnimationFrame(read);
    preference.addEventListener('change', read);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener('change', read);
    };
  }, []);

  function toggle() {
    const root = document.documentElement;
    const current = readColorMode(root.dataset.colorMode)
      ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    root.dataset.switchingColorMode = '';
    root.dataset.colorMode = next;
    requestAnimationFrame(() => requestAnimationFrame(() => { delete root.dataset.switchingColorMode; }));
    document.cookie = `${COLOR_MODE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    setDark(next === 'dark');
  }

  return <button className="color-mode-button" type="button" aria-label={label} aria-pressed={dark} title={label} onClick={toggle}>
    <span aria-hidden="true">◐</span>
  </button>;
}

import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { COLOR_MODE_COOKIE, readColorMode } from '@/lib/color-mode';
import './style.css';
import './experience.css';
import './seasonal.css';
import './showcase.css';
import './color-mode.css';
import './journey.css';

export const metadata: Metadata = {
  title: 'Francisco Rafael | Ciência da Computação',
  description: 'Portfólio de Francisco Rafael Batista Vieira: desenvolvimento de software, inteligência artificial e análise de dados.',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [requestHeaders, requestCookies] = await Promise.all([headers(), cookies()]);
  const locale = requestHeaders.get('x-portfolio-language') === 'en' ? 'en' : 'pt-BR';
  const mode = readColorMode(requestCookies.get(COLOR_MODE_COOKIE)?.value);
  return <html lang={locale} data-color-mode={mode}><body>{children}</body></html>;
}

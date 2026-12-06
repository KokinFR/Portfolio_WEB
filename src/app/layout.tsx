import type { Metadata } from 'next';
import { headers } from 'next/headers';
import './style.css';
import './experience.css';
import './seasonal.css';
import './showcase.css';

export const metadata: Metadata = {
  title: 'Francisco Rafael | Ciência da Computação',
  description: 'Portfólio de Francisco Rafael Batista Vieira: desenvolvimento de software, inteligência artificial e análise de dados.',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = (await headers()).get('x-portfolio-language') === 'en' ? 'en' : 'pt-BR';
  return <html lang={locale}><body>{children}</body></html>;
}

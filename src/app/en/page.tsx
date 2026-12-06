import type { Metadata } from 'next';
import { Portfolio } from '../portfolio';
import { loadPortfolio } from '@/lib/portfolio-data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Francisco Rafael | Computer Science',
  description: 'Francisco Rafael Batista Vieira’s portfolio in software development, AI and data analysis.',
};

export default async function EnglishHome() {
  return <Portfolio locale="en" {...await loadPortfolio('en')} />;
}

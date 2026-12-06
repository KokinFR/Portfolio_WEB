import { Portfolio } from './portfolio';
import { loadPortfolio } from '@/lib/portfolio-data';

export const dynamic = 'force-dynamic';

export default async function Home() {
  return <Portfolio locale="pt" {...await loadPortfolio('pt')} />;
}

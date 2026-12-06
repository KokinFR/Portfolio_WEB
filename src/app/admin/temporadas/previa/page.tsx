import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Portfolio } from '@/app/portfolio';
import { adminClient, requireAdmin } from '@/lib/supabase';
import { loadPortfolio } from '@/lib/portfolio-data';
import { dateInSaoPaulo, isCalendarDate, selectSeason, type Season } from '@/lib/seasons';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Prévia privada de temporada',
  robots: { index: false, follow: false },
};

export default async function SeasonPreview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  try { await requireAdmin(); } catch { redirect('/admin'); }
  const query = await searchParams;
  const locale = query.idioma === 'en' ? 'en' : 'pt';
  const date = typeof query.data === 'string' ? query.data : undefined;
  const id = typeof query.id === 'string' ? query.id : undefined;
  if ((date && !isCalendarDate(date)) || (!id && !date)) notFound();

  const result = await adminClient().from('seasons').select('*');
  if (result.error) throw new Error('Não foi possível preparar a prévia da temporada.');
  const events = (result.data ?? []) as Season[];
  const selected = events.find((event) => event.id === id);
  if (id && !selected) notFound();
  const day = date ?? selected?.starts_on ?? dateInSaoPaulo();
  const season = date ? selectSeason(events, day, locale, id) : selected ?? null;
  const publicData = await loadPortfolio(locale);
  const translation = new URLSearchParams();
  if (id) translation.set('id', id);
  if (date) translation.set('data', date);
  translation.set('idioma', locale === 'pt' ? 'en' : 'pt');
  const name = season ? (locale === 'en' ? season.name_en || season.name : season.name) : (locale === 'en' ? 'Default theme' : 'Tema padrão');
  const label = `${locale === 'en' ? 'Private preview' : 'Prévia privada'} · ${name}${date ? ` · ${date}` : ''}`;
  return <Portfolio locale={locale} {...publicData} day={day} season={season}
    preview={{ label, translationHref: `/admin/temporadas/previa?${translation}` }} />;
}

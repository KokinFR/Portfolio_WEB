import 'server-only';
import { publicClient, publicSupabaseConfig } from './supabase';
import { dateInSaoPaulo, selectSeason, type Locale, type Season } from './seasons';

const projectFields = 'id,title,summary,category,image_alt,image_url,technologies,github_url,demo_url,featured,problem,objective,features,project_status';
const localizedFields = `${projectFields},title_en,summary_en,category_en,image_alt_en`;

export type Project = {
  id: string; title: string; summary: string; category: string | null;
  image_alt: string | null; image_url: string | null; technologies: string[];
  github_url: string | null; demo_url: string | null; featured: boolean;
  problem?: string | null; objective?: string | null; features?: string | null; project_status?: string | null;
  title_en?: string | null; summary_en?: string | null; category_en?: string | null; image_alt_en?: string | null;
};

export async function loadPortfolio(locale: Locale) {
  const day = dateInSaoPaulo();
  if (!publicSupabaseConfig()) {
    return { projects: [], unavailable: false, season: null, day };
  }
  const db = publicClient();
  const projectsQuery = (fields: string) => db.from('projects').select(fields)
    .eq('publication_status', 'published').order('featured', { ascending: false })
    .order('display_order').order('created_at', { ascending: false });
  const [projectResult, seasonResult] = await Promise.all([
    projectsQuery(locale === 'en' ? localizedFields : projectFields),
    db.from('seasons').select('*').eq('approved', true).eq('enabled', true)
      .lte('starts_on', day).gte('ends_on', day),
  ]);
  // Keep existing projects visible while migrating an already configured database.
  const result = projectResult.error?.code === '42703' && locale === 'en'
    ? await projectsQuery(projectFields) : projectResult;
  if (seasonResult.error && seasonResult.error.code !== 'PGRST205') {
    console.error('Não foi possível carregar temporadas.', seasonResult.error.code);
  }
  return {
    projects: (result.data ?? []) as unknown as Project[],
    unavailable: Boolean(result.error),
    season: selectSeason((seasonResult.data ?? []) as Season[], day, locale),
    day,
  };
}

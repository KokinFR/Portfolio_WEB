export const SITE_TIME_ZONE = 'America/Sao_Paulo';
export type Locale = 'pt' | 'en';
export type Theme = 'default' | 'christmas' | 'new-year' | 'halloween' | 'carnival' | 'technology';
export const themes: Record<Theme, string> = {
  default: 'Padrão',
  christmas: 'Natal',
  'new-year': 'Ano Novo',
  halloween: 'Halloween',
  carnival: 'Carnaval',
  technology: 'Tecnologia',
};

export type Season = {
  id: string;
  name: string;
  name_en: string;
  theme: Theme;
  starts_on: string;
  ends_on: string;
  priority: number;
  audience: 'all' | 'br';
  language: 'all' | Locale;
  approved: boolean;
  enabled: boolean;
  message: string;
  message_en: string;
  effects: boolean;
  narration: boolean;
};

const calendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: SITE_TIME_ZONE, calendar: 'gregory', numberingSystem: 'latn',
  year: 'numeric', month: '2-digit', day: '2-digit',
});

export function dateInSaoPaulo(now = new Date()) {
  const parts = Object.fromEntries(calendar.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function isCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function selectSeason(events: Season[], day: string, locale: Locale, previewId?: string) {
  return events.filter((event) =>
    ((event.approved && event.enabled) || event.id === previewId)
    && (event.language === 'all' || event.language === locale)
    && event.starts_on <= day && day <= event.ends_on
  ).sort((a, b) =>
    b.priority - a.priority || b.starts_on.localeCompare(a.starts_on) || a.id.localeCompare(b.id)
  )[0] ?? null;
}

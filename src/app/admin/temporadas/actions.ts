'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isCalendarDate, themes } from '@/lib/seasons';
import { adminClient, requireAdmin } from '@/lib/supabase';

const path = '/admin/temporadas';
const validId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function saveSeason(form: FormData) {
  await requireAdmin();
  const field = (key: string) => String(form.get(key) ?? '').trim();
  const id = field('id');
  const theme = field('theme');
  const name = field('name');
  const nameEn = field('name_en');
  const start = field('starts_on');
  const end = field('ends_on');
  const priority = Number(field('priority'));
  const audience = field('audience');
  const language = field('language');
  const message = field('message');
  const messageEn = field('message_en');
  const source = field('source_url');
  const back = id && validId.test(id) ? `${path}?editar=${id}&` : `${path}?novo=1&`;
  let sourceValid = !source && theme !== 'technology';
  if (source && source.length <= 2000) {
    try { sourceValid = new URL(source).protocol === 'https:'; } catch { /* Invalid URL. */ }
  }
  if ((id && !validId.test(id)) || !name || name.length > 100 || nameEn.length > 100
    || !Object.hasOwn(themes, theme) || !isCalendarDate(start) || !isCalendarDate(end) || start > end
    || !Number.isInteger(priority) || priority < 0 || priority > 1000
    || !['all', 'br'].includes(audience) || !['all', 'pt', 'en'].includes(language)
    || message.length > 500 || messageEn.length > 500 || !sourceValid) {
    redirect(`${back}erro=campos`);
  }
  const row = {
    name, name_en: nameEn, theme, starts_on: start, ends_on: end, priority, audience, language,
    message, message_en: messageEn, source_url: source || null,
    approved: form.get('approved') === 'on', enabled: form.get('enabled') === 'on',
    effects: form.get('effects') === 'on',
  };
  const table = adminClient().from('seasons');
  const result = await (id ? table.update(row).eq('id', id) : table.insert(row)).select('id').single();
  if (result.error || !result.data) redirect(`${back}erro=banco`);
  revalidatePath('/');
  revalidatePath('/en');
  revalidatePath(path);
  redirect(`${path}?editar=${result.data.id}&salvo=1`);
}

export async function deleteSeason(form: FormData) {
  await requireAdmin();
  const id = String(form.get('id') ?? '');
  if (!validId.test(id)) redirect(`${path}?erro=campos`);
  const { error } = await adminClient().from('seasons').delete().eq('id', id);
  if (error) redirect(`${path}?editar=${id}&erro=banco`);
  revalidatePath('/');
  revalidatePath('/en');
  revalidatePath(path);
  redirect(`${path}?excluido=1`);
}

import 'server-only';
import { createClient, type User } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

function httpUrl(value: string | undefined) {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password && !url.search && !url.hash) return url;
  } catch { /* Invalid URL. */ }
  return null;
}

function publicKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
    || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
}

export function publicSupabaseConfig() {
  const url = httpUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = publicKey();
  return url && key ? { url: url.href, key } : null;
}

export function adminLoginSetup() {
  const fields: string[] = [];
  if (!httpUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)) fields.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!publicKey()) fields.push('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (ou NEXT_PUBLIC_SUPABASE_ANON_KEY)');
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) fields.push('SUPABASE_SERVICE_ROLE_KEY');
  if (!/^\d+$/.test(process.env.ADMIN_GITHUB_USER_ID?.trim() ?? '')) fields.push('ADMIN_GITHUB_USER_ID');
  const site = httpUrl(process.env.SITE_URL);
  if (!site || site.pathname !== '/') fields.push('SITE_URL');
  if (!site || fields.length) return { ready: false, fields } as const;
  return { ready: true, origin: site.origin } as const;
}

function config() {
  const setup = publicSupabaseConfig();
  if (!setup) throw new Error('Configure a URL e a chave pública do Supabase.');
  return setup;
}
export async function authClient() {
  const { url, key } = config();
  const jar = await cookies();
  return createServerClient(url, key, { cookies: {
    getAll() { return jar.getAll(); },
    setAll(values) { try { values.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* Server Components cannot set cookies. */ } },
  } });
}
export function isAdminUser(user: User | null | undefined) {
  const id = process.env.ADMIN_GITHUB_USER_ID?.trim();
  return Boolean(id && user?.identities?.some((identity) =>
    identity.provider === 'github' && String(identity.identity_data?.sub ?? '') === id));
}

export async function requireAdmin() {
  if (!adminLoginSetup().ready) throw new Error('Administrador não configurado.');
  const auth = await authClient();
  const { data, error } = await auth.auth.getUser();
  if (error || !isAdminUser(data.user)) throw new Error('Acesso não autorizado.');
  return data.user;
}
export function adminClient() {
  const { url } = config();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!key) throw new Error('Chave de serviço não configurada.');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
export function publicClient() {
  const { url, key } = config();
  return createClient(url, key, { auth: { persistSession: false } });
}

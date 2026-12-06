import { NextResponse } from 'next/server';
import { adminLoginSetup, authClient, isAdminUser } from '@/lib/supabase';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const setup = adminLoginSetup();
  const back = (error?: string) => NextResponse.redirect(new URL(
    error ? `/admin?erro=${error}` : '/admin', setup.ready ? setup.origin : url.origin,
  ));
  if (!setup.ready) return back('configuracao');
  if (url.searchParams.get('error') === 'access_denied' || url.searchParams.get('error_code') === 'access_denied') {
    return back('cancelado');
  }
  const code = url.searchParams.get('code');
  if (!code) return back('login');

  try {
    const client = await authClient();
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (error) return back('login');
    if (!isAdminUser(data.user)) {
      await client.auth.signOut({ scope: 'local' });
      return back('acesso');
    }
    return back();
  } catch {
    return back('login');
  }
}

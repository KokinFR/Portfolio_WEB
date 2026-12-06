import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  const english = request.nextUrl.pathname === '/en'
    || (request.nextUrl.pathname === '/admin/temporadas/previa' && request.nextUrl.searchParams.get('idioma') === 'en');
  headers.set('x-portfolio-language', english ? 'en' : 'pt-BR');
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ['/', '/en', '/admin/temporadas/previa'] };

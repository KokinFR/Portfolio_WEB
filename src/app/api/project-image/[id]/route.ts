import { adminClient, publicClient } from '@/lib/supabase';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response(null, { status: 404 });
  const { data } = await publicClient().from('projects').select('image_url').eq('id', id).eq('publication_status', 'published').maybeSingle();
  if (!data?.image_url) return new Response(null, { status: 404 });
  const { data: image, error } = await adminClient().storage.from('project-images').download(data.image_url);
  if (error || !image) return new Response(null, { status: 404 });
  return new Response(image, { headers: { 'Content-Type': image.type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=60' } });
}

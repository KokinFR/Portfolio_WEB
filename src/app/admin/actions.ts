'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { adminClient, adminLoginSetup, authClient, requireAdmin } from '@/lib/supabase';

export async function signIn() {
  const setup = adminLoginSetup();
  if (!setup.ready) redirect('/admin?erro=configuracao');

  let destination: string | undefined;
  try {
    const auth = await authClient();
    const { data, error } = await auth.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: new URL('/auth/callback', setup.origin).href,
        skipBrowserRedirect: true,
      },
    });
    if (!error && data.url) destination = data.url;
  } catch { /* Report the failure on the login screen. */ }
  redirect(destination ?? '/admin?erro=login');
}
export async function signOut() {
  const auth = await authClient();
  await auth.auth.signOut();
  redirect('/admin');
}
export async function createProject(form: FormData) {
  await requireAdmin();
  const title = String(form.get('title') ?? '').trim();
  const summary = String(form.get('summary') ?? '').trim();
  const category = String(form.get('category') ?? '').trim();
  const imageAlt = String(form.get('imageAlt') ?? '').trim();
  if (!title || title.length > 140 || !summary || summary.length > 1000 || category.length > 100 || imageAlt.length > 200) throw new Error('Confira os campos do projeto.');
  const technologies = String(form.get('technologies') ?? '').split(',').map(item => item.trim()).filter(Boolean);
  if (technologies.length > 20 || technologies.some(item => item.length > 60)) throw new Error('Use até 20 tecnologias, de até 60 caracteres cada.');
  const image = form.get('image');
  let imageUrl: string | null = null;
  let imagePath: string | null = null;
  const client = adminClient();
  if (image instanceof File && image.size > 0) {
    if (image.size > 5 * 1024 * 1024 || !imageAlt) throw new Error('A imagem deve ter até 5 MB e texto alternativo.');
    const bytes = new Uint8Array(await image.arrayBuffer());
    const png = bytes.length >= 8 && [137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
    const jpeg = bytes.length >= 3 && bytes[0]===255 && bytes[1]===216 && bytes[2]===255;
    const webp = bytes.length >= 12 && new TextDecoder().decode(bytes.slice(0,4))==='RIFF' && new TextDecoder().decode(bytes.slice(8,12))==='WEBP';
    if (!png && !jpeg && !webp) throw new Error('Use uma imagem PNG, JPEG ou WebP válida.');
    const ext = png ? 'png' : jpeg ? 'jpg' : 'webp';
    imagePath = `${crypto.randomUUID()}.${ext}`;
    const { error } = await client.storage.from('project-images').upload(imagePath, bytes, { contentType: png ? 'image/png' : jpeg ? 'image/jpeg' : 'image/webp', upsert: false });
    if (error) throw new Error('Não foi possível enviar a imagem.');
    imageUrl = imagePath;
  }
  const { error } = await client.from('projects').insert({ title, slug: crypto.randomUUID(), summary, category: category || null, technologies: [...new Set(technologies)], image_url: imageUrl, image_alt: imageAlt || null, publication_status: 'draft' });
  if (error) {
    if (imagePath) await client.storage.from('project-images').remove([imagePath]);
    throw new Error('Não foi possível salvar o projeto.');
  }
  revalidatePath('/admin');
}
export async function publishProject(form: FormData) {
  await requireAdmin();
  const id = String(form.get('id') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('Projeto inválido.');
  const { error } = await adminClient().from('projects').update({ publication_status: 'published', updated_at: new Date().toISOString() }).eq('id', id).eq('publication_status', 'draft');
  if (error) throw new Error('Não foi possível publicar.');
  revalidatePath('/');
  revalidatePath('/en');
  revalidatePath('/admin');
}

export async function saveProjectTranslation(form: FormData) {
  await requireAdmin();
  const id = String(form.get('id') ?? '');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Projeto inválido.');
  const limits = { title_en: 140, summary_en: 1000, category_en: 100, image_alt_en: 200 };
  const translation = Object.fromEntries(Object.entries(limits).map(([field, limit]) => {
    const value = String(form.get(field) ?? '').trim();
    if (value.length > limit) throw new Error('Confira o tamanho dos campos da tradução.');
    return [field, value || null];
  }));
  const { error } = await adminClient().from('projects').update(translation).eq('id', id).select('id').single();
  if (error) redirect('/admin?traducao=erro');
  revalidatePath('/en');
  revalidatePath('/admin');
  redirect('/admin?traducao=salva');
}

export async function saveProjectCase(form: FormData) {
  await requireAdmin();
  const id = String(form.get('id') ?? '');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Projeto inválido.');
  const limits = { problem: 1000, objective: 1000, features: 1500, project_status: 140, github_url: 500, demo_url: 500 };
  const updates = Object.fromEntries(Object.entries(limits).map(([field, limit]) => {
    const value = String(form.get(field) ?? '').trim();
    if (value.length > limit) redirect('/admin?case=campos');
    return [field, value || null];
  }));
  const technologies = String(form.get('technologies') ?? '').split(',').map((item) => item.trim()).filter(Boolean);
  if (technologies.length > 20 || technologies.some((item) => item.length > 60)) redirect('/admin?case=campos');
  for (const url of [updates.github_url, updates.demo_url]) {
    if (!url) continue;
    let valid = false;
    try { valid = ['https:', 'http:'].includes(new URL(url).protocol); } catch { /* Invalid URL. */ }
    if (!valid) redirect('/admin?case=campos');
  }
  const { error } = await adminClient().from('projects').update({
    ...updates, technologies: [...new Set(technologies)], featured: form.get('featured') === 'on',
    updated_at: new Date().toISOString(),
  }).eq('id', id).select('id').single();
  if (error) redirect('/admin?case=erro');
  revalidatePath('/');
  revalidatePath('/en');
  revalidatePath('/admin');
  redirect('/admin?case=salvo');
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { adminClient, requireAdmin } from '@/lib/supabase';
import { dateInSaoPaulo, themes, type Season } from '@/lib/seasons';
import { deleteSeason, saveSeason } from './actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Temporadas e eventos',
  robots: { index: false, follow: false },
};

type Entry = Season & { source_url: string | null };

export default async function SeasonsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  try { await requireAdmin(); } catch { redirect('/admin'); }
  const query = await searchParams;
  const result = await adminClient().from('seasons').select('*').order('starts_on', { ascending: false }).order('priority', { ascending: false });
  const entries = (result.data ?? []) as Entry[];
  const event = entries.find((entry) => entry.id === query.editar);
  const today = dateInSaoPaulo();

  return <main className="admin-wrap seasons-admin">
    <nav className="admin-header" aria-label="Painel">
      <Link href="/admin">← Projetos</Link>
      <Link className="button outline" href="/admin/temporadas?novo=1">Novo evento</Link>
    </nav>
    <p className="eyebrow">Painel administrativo</p><h1>Temporadas e eventos.</h1>
    <p>Calendário do site em <strong>America/Sao_Paulo</strong>. A exibição pública exige aprovação, ativação e datas vigentes.</p>
    {query.salvo === '1' && <p role="status">Evento salvo.</p>}
    {query.excluido === '1' && <p role="status">Evento excluído.</p>}
    {query.erro && <p role="alert">{query.erro === 'campos'
      ? 'Revise as datas, a prioridade e a fonte HTTPS obrigatória para eventos tecnológicos.'
      : 'Não foi possível salvar a alteração.'}</p>}
    {result.error ? <p role="alert">Não foi possível carregar as temporadas. Confira a conexão e a migration do calendário.</p> :
      <div className="admin-grid">
        <section className="admin-panel">
          <h2>Calendário</h2>
          {entries.length ? entries.map((entry) => <article className="admin-item" key={entry.id}>
            <div><strong>{entry.name}</strong><p>{entry.starts_on} a {entry.ends_on}</p>
              <p>{!entry.approved ? 'Rascunho' : entry.enabled ? 'Aprovado e habilitado' : 'Aprovado e desativado'}</p>
            </div>
            <div className="event-actions">
              <Link className="button primary" href={`/admin/temporadas/previa?id=${entry.id}`}>Visualizar prévia</Link>
              <Link className="button outline" href={`/admin/temporadas?editar=${entry.id}`}>Editar</Link>
            </div>
          </article>) : <p>Nenhum evento cadastrado.</p>}
          <form className="admin-form simulator" method="get" action="/admin/temporadas/previa">
            <h3>Simular calendário</h3>
            {event && <input type="hidden" name="id" value={event.id} />}
            <label>Data simulada<input type="date" name="data" required defaultValue={event?.starts_on ?? today} /></label>
            <label>Idioma<select name="idioma"><option value="pt">Português</option><option value="en">English</option></select></label>
            <button className="button outline" type="submit">Simular calendário ↗</button>
          </form>
        </section>
        <section className="admin-panel">
          <h2>{event ? `Editar ${event.name}` : 'Criar evento'}</h2>
          <form className="admin-form" key={event?.id ?? 'new'} action={saveSeason}>
            {event && <input type="hidden" name="id" value={event.id} />}
            <label>Nome<input name="name" required maxLength={100} defaultValue={event?.name} /></label>
            <label>Nome em inglês<input name="name_en" maxLength={100} defaultValue={event?.name_en} /></label>
            <div className="season-fields">
              <label>Primeiro dia<input type="date" name="starts_on" required defaultValue={event?.starts_on ?? today} /></label>
              <label>Último dia<input type="date" name="ends_on" required defaultValue={event?.ends_on ?? today} /></label>
              <label>Tema<select name="theme" defaultValue={event?.theme ?? 'default'}>
                {Object.entries(themes).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select></label>
              <label>Prioridade<input type="number" name="priority" min={0} max={1000} required defaultValue={event?.priority ?? 0} /></label>
              <label>Público<select name="audience" defaultValue={event?.audience ?? 'all'}><option value="all">Global</option><option value="br">Brasil</option></select></label>
              <label>Exibir nas versões<select name="language" defaultValue={event?.language ?? 'all'}><option value="all">Português e inglês</option><option value="pt">Português</option><option value="en">Inglês</option></select></label>
            </div>
            <label>Mensagem em português<textarea name="message" maxLength={500} rows={2} defaultValue={event?.message} /></label>
            <label>Mensagem em inglês<textarea name="message_en" maxLength={500} rows={2} defaultValue={event?.message_en} /></label>
            <label>Fonte oficial<input type="url" name="source_url" placeholder="https://" maxLength={2000} defaultValue={event?.source_url ?? ''} /></label>
            <label className="inline-check"><input type="checkbox" name="effects" defaultChecked={event?.effects ?? true} /> Efeitos visuais</label>
            <label className="inline-check"><input type="checkbox" name="approved" defaultChecked={event?.approved ?? false} /> Aprovar evento</label>
            <label className="inline-check"><input type="checkbox" name="enabled" defaultChecked={event?.enabled ?? false} /> Habilitar exibição no período</label>
            <button type="submit" className="button primary">Salvar evento</button>
          </form>
          {event && <details className="delete-season">
            <summary>Excluir evento</summary>
            <form action={deleteSeason}>
              <input type="hidden" name="id" value={event.id} />
              <button type="submit" className="button outline">Confirmar exclusão</button>
            </form>
          </details>}
        </section>
      </div>}
  </main>;
}

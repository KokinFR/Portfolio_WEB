import Link from 'next/link';
import { adminClient, adminLoginSetup, requireAdmin } from '@/lib/supabase';
import { createProject, publishProject, saveProjectCase, saveProjectTranslation, signIn, signOut } from './actions';
import type { Project } from '@/lib/portfolio-data';

export const dynamic = 'force-dynamic';
type AdminProject = Pick<Project, 'id' | 'title' | 'title_en' | 'summary_en' | 'category_en' | 'image_alt_en'
  | 'problem' | 'objective' | 'features' | 'project_status' | 'github_url' | 'demo_url' | 'technologies' | 'featured'> & {
    publication_status: string;
  };

export default async function Admin({ searchParams }: { searchParams: Promise<{ traducao?: string; case?: string; erro?: string }> }) {
  const query = await searchParams;
  const setup = adminLoginSetup();
  let authorized = false;
  if (setup.ready) {
    try { await requireAdmin(); authorized = true; } catch { /* Fail closed. */ }
  }
  const loginMessage = query.erro === 'cancelado' ? 'O login pelo GitHub foi cancelado.'
    : query.erro === 'acesso' ? 'Esta conta GitHub não está autorizada a acessar o painel.'
      : (query.erro === 'login' || query.erro === 'configuracao') ? 'Não foi possível concluir o login. Tente novamente.' : '';
  if (!authorized) return <main className="admin-wrap">
    <Link href="/" className="brand">FR<span>.</span></Link>
    <div className="admin-panel">
      <p className="eyebrow">Acesso privado</p><h1>Área administrativa.</h1>
      {setup.ready ? <>
        <p>Entre com a conta GitHub autorizada.</p>
        {loginMessage && <p role="alert">{loginMessage}</p>}
        <form action={signIn}><button className="button primary">Entrar com GitHub ↗</button></form>
      </> : <div role="status">
        <p><strong>Painel ainda sem configuração.</strong> O login fica disponível após configurar o Supabase e o GitHub.</p>
        {process.env.NODE_ENV === 'development' && <>
          <p>Preencha ou corrija estas variáveis em <code>.env.local</code> e reinicie o servidor:</p>
          <ul>{setup.fields.map((field) => <li key={field}><code>{field}</code></li>)}</ul>
        </>}
      </div>}
    </div>
  </main>;

  const db = adminClient();
  const list = (fields: string) => db.from('projects').select(fields).order('created_at', { ascending: false });
  const fields = 'id,title,publication_status,problem,objective,features,project_status,github_url,demo_url,technologies,featured';
  const first = await list(`${fields},title_en,summary_en,category_en,image_alt_en`);
  const translationsAvailable = first.error?.code !== '42703';
  const result = translationsAvailable ? first : await list(fields);
  const projects = (result.data ?? []) as unknown as AdminProject[];
  return <main className="admin-wrap">
    <header className="admin-header">
      <Link href="/" className="brand">FR<span>.</span></Link>
      <Link href="/admin/temporadas">Temporadas e eventos ↗</Link>
      <form action={signOut}><button className="button outline">Sair</button></form>
    </header>
    <p className="eyebrow">Painel / Projetos</p><h1>Seus projetos.</h1>
    <p>Cadastre como rascunho e revise antes de publicar.</p>
    {query.traducao === 'salva' && <p role="status">Tradução salva.</p>}
    {query.traducao === 'erro' && <p role="alert">Não foi possível salvar a tradução.</p>}
    {query.case === 'salvo' && <p role="status">Case salvo.</p>}
    {query.case === 'erro' && <p role="alert">Não foi possível salvar o case.</p>}
    {query.case === 'campos' && <p role="alert">Confira o tamanho dos campos e os links do case.</p>}
    <div className="admin-grid">
      <section className="admin-panel"><h2>Novo projeto</h2>
        <form action={createProject} className="admin-form">
          <label>Nome<input name="title" maxLength={140} required /></label>
          <label>Resumo<textarea name="summary" maxLength={1000} required rows={4} /></label>
          <label>Categoria<input name="category" maxLength={100} /></label>
          <label>Tecnologias separadas por vírgula<input name="technologies" maxLength={1220} /></label>
          <label>Imagem do projeto<input type="file" name="image" accept="image/png,image/jpeg,image/webp" /></label>
          <label>Descrição da imagem para acessibilidade<input name="imageAlt" maxLength={200} /></label>
          <small>PNG, JPEG ou WebP, até 5 MB. Ao escolher uma imagem, preencha sua descrição.</small>
          <button className="button primary">Salvar rascunho</button>
        </form>
      </section>
      <section className="admin-panel"><h2>Projetos cadastrados</h2>
        {result.error ? <p>Não foi possível carregar os projetos.</p> : !projects.length
          ? <p>Nenhum projeto cadastrado ainda.</p> : projects.map(project => <article className="project-admin-entry" key={project.id}>
            <div className="admin-item"><div><strong>{project.title}</strong>
              <p>{project.publication_status === 'published' ? 'Publicado' : project.publication_status === 'draft' ? 'Rascunho' : 'Arquivado'}</p>
            </div>
            {project.publication_status === 'draft' && <form action={publishProject}>
              <input type="hidden" name="id" value={project.id} />
              <button className="button outline">Aprovar e publicar</button>
            </form>}</div>
            <details>
              <summary>Editar case</summary>
              <form className="admin-form" action={saveProjectCase}>
                <input type="hidden" name="id" value={project.id} />
                <label>Problema<textarea name="problem" maxLength={1000} rows={2} defaultValue={project.problem ?? ''} /></label>
                <label>Objetivo<textarea name="objective" maxLength={1000} rows={2} defaultValue={project.objective ?? ''} /></label>
                <label>Funcionalidades<textarea name="features" maxLength={1500} rows={3} defaultValue={project.features ?? ''} /></label>
                <label>Situação<input name="project_status" maxLength={140} defaultValue={project.project_status ?? ''} /></label>
                <label>Tecnologias separadas por vírgula<input name="technologies" maxLength={1220} defaultValue={project.technologies?.join(', ') ?? ''} /></label>
                <label>Link do repositório<input type="url" name="github_url" maxLength={500} defaultValue={project.github_url ?? ''} /></label>
                <label>Link da demonstração<input type="url" name="demo_url" maxLength={500} defaultValue={project.demo_url ?? ''} /></label>
                <label className="inline-check"><input type="checkbox" name="featured" defaultChecked={project.featured} /> Destacar projeto</label>
                <button className="button outline">Salvar case</button>
              </form>
            </details>
            {translationsAvailable && <details>
              <summary>Versão em inglês</summary>
              <form action={saveProjectTranslation} className="admin-form">
                <input type="hidden" name="id" value={project.id} />
                <label>Nome<input name="title_en" maxLength={140} defaultValue={project.title_en ?? ''} /></label>
                <label>Resumo<textarea name="summary_en" maxLength={1000} rows={3} defaultValue={project.summary_en ?? ''} /></label>
                <label>Categoria<input name="category_en" maxLength={100} defaultValue={project.category_en ?? ''} /></label>
                <label>Descrição da imagem<input name="image_alt_en" maxLength={200} defaultValue={project.image_alt_en ?? ''} /></label>
                <button className="button outline">Salvar tradução</button>
              </form>
            </details>}
          </article>)}
      </section>
    </div>
  </main>;
}

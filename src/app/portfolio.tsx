import Link from 'next/link';
import { Experience, RefreshSeason } from './experience';
import { PortfolioNavigation } from './portfolio-navigation';
import { SeasonDecoration } from './season-decoration';
import { ProjectGallery, ToolsShowcase } from './showcase-controls';
import { ProjectShowcase } from './project-showcase';
import { portfolioCopy } from '@/lib/portfolio-copy';
import type { Project } from '@/lib/portfolio-data';
import type { Locale, Season } from '@/lib/seasons';

const github = 'https://github.com/KokinFR';

export function Portfolio({ locale, projects, unavailable, season, day, preview }: {
  locale: Locale; projects: Project[]; unavailable: boolean; season: Season | null; day: string;
  preview?: { label: string; translationHref: string };
}) {
  const copy = portfolioCopy[locale];
  const en = locale === 'en';
  const seasonName = season ? (en ? season.name_en || season.name : season.name) : '';
  const greeting = season ? (en ? season.message_en : season.message) : '';
  const theme = season?.theme ?? 'default';

  return <div className="portfolio" id="inicio" data-theme={theme} data-season-effects={season?.effects ? 'on' : 'off'} lang={en ? 'en' : 'pt-BR'}>
    {!preview && <RefreshSeason day={day} />}
    <a className="skip-link" href="#conteudo">{copy.skip}</a>
    <SeasonDecoration theme={theme} placement="atmosphere" />
    {preview && <div className="preview-strip"><div className="wrap">
      <strong>{preview.label}</strong>
      <div className="preview-actions">
        <Link href="/admin/temporadas">{en ? 'Back to seasons' : 'Voltar às temporadas'}</Link>
        <Link href={en ? '/en' : '/'}>{en ? 'Exit preview' : 'Sair da prévia'} ↗</Link>
      </div>
    </div></div>}
    <SeasonDecoration theme={theme} placement="header" />
    <PortfolioNavigation label={copy.navigation} brand={`Francisco Rafael, ${copy.home}`} destinations={[
      { id: 'inicio', label: copy.home }, { id: 'capitulos', label: copy.chaptersLabel },
      { id: 'projetos', label: copy.projects }, { id: 'contato', label: copy.contact },
    ]}>
      <div className="portfolio-utilities">
        <a className="portfolio-github" href={github}>GitHub ↗</a>
        <div className="language-switch" aria-label={copy.language} role="group">
          {/* Reload the document so the root language changes with it. */}
          {en ? <a href={preview?.translationHref ?? '/'} hrefLang="pt-BR" lang="pt-BR" aria-label="Português brasileiro">PT</a> : <span aria-current="page">PT</span>}
          {en ? <span aria-current="page">EN</span> : <a href={preview?.translationHref ?? '/en'} hrefLang="en" lang="en" aria-label="English">EN</a>}
        </div>
      </div>
    </PortfolioNavigation>
    <Experience locale={locale} chapterIds={copy.chapters.map(([id]) => id)} preview={Boolean(preview)} />
    {season && <aside aria-label={seasonName} className="season-greeting wrap">
      <span className="season-icon" aria-hidden="true">✦</span>
      <strong lang={en && !season.name_en ? 'pt-BR' : undefined}>{seasonName}</strong>
      {greeting && <span>{greeting}</span>}
    </aside>}
    <main id="conteudo" className="wrap" tabIndex={-1}>
      <section className="hero">
        <div className="hero-presentation">
          <p className="eyebrow"><span className="dot" /> {copy.focus}</p>
          <h1>Francisco<br />Rafael<span>.</span></h1>
          <p className="intro">{copy.intro}</p>
          <div className="actions"><a className="button primary" href="#projetos">{copy.exploreProjects} <span aria-hidden="true">↘</span></a></div>
        </div>
        <aside className="hero-note">
          <SeasonDecoration theme={theme} placement="hero" />
          <span className="eyebrow">{copy.education}</span>
          <div className="mark" aria-hidden="true">✳</div>
          <h2>{copy.degree}</h2>
          <p>Faculdade Católica da Paraíba</p>
          <span className="note-foot">{copy.semester}</span>
        </aside>
      </section>
      <ToolsShowcase locale={locale} />
      <section id="capitulos" className="section chapter-menu">
        <h2>{copy.exploreChapters}</h2>
        <nav className="chapter-links" aria-label={copy.chaptersLabel}>
          {copy.chapters.map(([id, title], index) => <a href={`#${id}`} key={id}>
            <span className="eyebrow" aria-hidden="true">0{index + 1} ↗</span><strong>{title}</strong>
          </a>)}
        </nav>
      </section>
      {copy.chapters.map(([id, title, text]) => <section key={id} className="section" id={id}>
        <div className="section-head">
          <h2>{title}<em>.</em></h2><p>{id === 'projetos' ? copy.projectIntro : text}</p>
        </div>
        {id === 'projetos' && <div className="season-project-frame">
          <SeasonDecoration theme={theme} placement="project" />
          <ProjectLab projects={projects} unavailable={unavailable} locale={locale} />
        </div>}
        {id === 'jornada' && <div className="facts">
          <div><span>{copy.education}</span><strong>Faculdade Católica da Paraíba · {copy.semester}</strong></div>
          <div><span>{copy.graduation}</span><strong>{copy.graduationDate}</strong></div>
          <div><span>{copy.ceremony}</span><strong>{copy.ceremonyDate}</strong></div>
        </div>}
      </section>)}
      <section className="section contact" id="contato">
        <div><p className="eyebrow">{copy.contact}</p><h2>{copy.contactHeading}</h2><p>{copy.contactCopy}</p></div>
        <a className="button primary" href={github}>{copy.contactLink} ↗</a>
      </section>
    </main>
    <footer className="wrap footer"><span>Francisco Rafael Batista Vieira</span></footer>
  </div>;
}

function ProjectLab({ projects, unavailable, locale }: { projects: Project[]; unavailable: boolean; locale: Locale }) {
  const copy = portfolioCopy[locale];
  if (!projects.length) return <div className="empty">
    <div className="empty-icon" aria-hidden="true">↗</div>
    <div><h3>{unavailable ? copy.unavailable : copy.emptyProjects}</h3><p>{unavailable ? copy.retry : copy.emptyNote}</p></div>
    <a href={github}>GitHub ↗</a>
  </div>;
  return <ProjectGallery locale={locale} cards={projects.map((project, index) =>
    <ProjectShowcase key={project.id} project={project} locale={locale} index={index} />
  )} />;
}

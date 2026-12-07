import Image from 'next/image';
import Link from 'next/link';
import { Experience, RefreshSeason } from './experience';
import { PortfolioNavigation } from './portfolio-navigation';
import { SeasonDecoration } from './season-decoration';
import { ProjectGallery, ToolsShowcase } from './showcase-controls';
import { ProjectShowcase } from './project-showcase';
import { ColorModeToggle } from './color-mode-toggle';
import { BeyondCode, Biography, StudiesAndEvents } from './portfolio-journey';
import { portfolioCopy } from '@/lib/portfolio-copy';
import type { Project } from '@/lib/portfolio-data';
import type { Locale, Season } from '@/lib/seasons';

const github = 'https://github.com/KokinFR';
const linkedin = 'https://www.linkedin.com/in/francisco-rafael-2a136326b/';
const email = 'franciscorafaelzero78@gmail.com';
const portraitSrc: string | null = null;

export function Portfolio({ locale, projects, unavailable, season, day, preview }: {
  locale: Locale; projects: Project[]; unavailable: boolean; season: Season | null; day: string;
  preview?: { label: string; translationHref: string };
}) {
  const copy = portfolioCopy[locale];
  const en = locale === 'en';
  const seasonName = season ? (en ? season.name_en || season.name : season.name) : '';
  const greeting = season ? (en ? season.message_en : season.message) : '';
  const theme = season?.theme ?? 'default';
  const chapterIds = copy.chapters.map(([id]) => id);

  return <div className="portfolio" id="inicio" data-theme={theme} data-season-effects={season?.effects ? 'on' : 'off'} lang={en ? 'en' : 'pt-BR'}>
    {!preview && <RefreshSeason day={day} />}
    <a className="skip-link" href="#conteudo">{copy.skip}</a>
    <SeasonDecoration theme={theme} placement="atmosphere" />
    {preview && <div className="preview-strip"><div className="wrap">
      <strong>{preview.label}</strong>
      <div className="preview-actions">
        <Link href="/admin/temporadas">{en ? 'Back to seasons' : 'Voltar às temporadas'}</Link>
        <Link href={en ? '/en' : '/'}>{en ? 'Exit preview' : 'Sair da prévia'}</Link>
      </div>
    </div></div>}
    <SeasonDecoration theme={theme} placement="header" />
    <PortfolioNavigation label={copy.navigation} brand={`Francisco Rafael, ${copy.home}`} destinations={[
      { id: 'inicio', label: copy.home },
      { id: 'capitulos', label: copy.chaptersLabel },
      { id: 'projetos', label: copy.projects }, { id: 'contato', label: copy.contact },
    ]}>
      <div className="portfolio-utilities">
        <a className="portfolio-github" href={github}>GitHub</a>
        <div className="language-switch" aria-label={copy.language} role="group">
          {/* Reload the document so the root language changes with it. */}
          {en ? <a href={preview?.translationHref ?? '/'} hrefLang="pt-BR" lang="pt-BR" aria-label="Português brasileiro">PT</a> : <span aria-current="page">PT</span>}
          {en ? <span aria-current="page">EN</span> : <a href={preview?.translationHref ?? '/en'} hrefLang="en" lang="en" aria-label="English">EN</a>}
        </div>
        <ColorModeToggle locale={locale} />
      </div>
    </PortfolioNavigation>
    <Experience locale={locale} chapterIds={chapterIds} preview={Boolean(preview)} />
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
          <div className="actions hero-actions">
            <a className="button primary" href="#capitulos">{copy.explorePortfolio}</a>
            <a className="button outline" href="#projetos">{copy.exploreProjects}</a>
            <a className="button soft" href="#contato">{copy.contact}</a>
          </div>
        </div>
        <div className="hero-portrait" aria-hidden={portraitSrc ? undefined : true}>
          <SeasonDecoration theme={theme} placement="hero" />
          {portraitSrc ? <Image
            className="hero-portrait-photo"
            src={portraitSrc}
            alt={copy.portraitAlt}
            fill
            sizes="(max-width: 341px) 88vw, (max-width: 700px) 300px, (max-width: 1100px) calc(35vw - 28px), 360px"
            loading="eager"
          /> : <span className="hero-monogram">FR<span>.</span></span>}
        </div>
      </section>
      <ToolsShowcase locale={locale} />
      <section id="capitulos" className="section chapter-menu">
        <div className="section-head"><h2>{copy.exploreChapters}</h2></div>
        <nav className="chapter-links" aria-label={copy.chaptersLabel}>
          {copy.chapters.map(([id, title, , description], index) => <a href={`#${id}`} key={id}>
            <span className="chapter-number" aria-hidden="true">0{index + 1}</span>
            <strong>{title}</strong>
            <span className="chapter-description">{description}</span>
          </a>)}
        </nav>
      </section>
      {copy.chapters.map(([id, title, text]) => <section key={id} className="section" id={id}>
        <div className="section-head">
          <h2>{title}</h2>
          {text && <p>{id === 'projetos' ? copy.projectIntro : text}</p>}
        </div>
        {id === 'sobre' && <Biography locale={locale} />}
        {id === 'projetos' && <div className="season-project-frame">
          <SeasonDecoration theme={theme} placement="project" />
          <ProjectLab projects={projects} unavailable={unavailable} locale={locale} />
        </div>}
        {id === 'jornada' && <div className="facts">
          <div><span>{copy.education}</span><strong>{copy.degree} · Faculdade Católica da Paraíba · {copy.semester}</strong></div>
          <div><span>{copy.graduation}</span><strong>{copy.graduationDate}</strong></div>
          <div><span>{copy.ceremony}</span><strong>{copy.ceremonyDate}</strong></div>
        </div>}
        {id === 'alem-do-codigo' && <BeyondCode locale={locale} />}
        {id === 'desafios' && <StudiesAndEvents locale={locale} day={day} />}
      </section>)}
      <section className="section contact" id="contato" aria-labelledby="contact-title">
        <div className="contact-panel">
          <div className="section-head"><h2 id="contact-title">{copy.contactHeading}</h2><p>{copy.contactCopy}</p></div>
          <ul className="contact-areas">
            {copy.contactAreas.map((area) => <li key={area}>{area}</li>)}
          </ul>
          <ul className="contact-availability">
            <li>{copy.contactRemote}</li><li>{copy.contactLocal}</li>
          </ul>
          <div className="contact-actions">
            <a className="button primary" href={`mailto:${email}`}>{copy.sendEmail}</a>
            <a className="button outline" href={linkedin}>LinkedIn</a>
            <a className="button outline" href={github}>GitHub</a>
          </div>
        </div>
      </section>
    </main>
    <footer className="portfolio-footer">
      <div className="wrap footer-inner">
        <div className="footer-identity">
          <strong>Francisco Rafael Batista Vieira<span>.</span></strong>
          <p>{copy.footerThanks}</p>
        </div>
        <nav className="footer-contact-links" aria-label={copy.footerLinks}>
          <a href={linkedin}>LinkedIn</a><a href={github}>GitHub</a><a href={`mailto:${email}`}>{copy.email}</a>
        </nav>
        <div className="footer-bottom">
          <nav className="footer-shortcuts" aria-label={copy.footerNavigation}>
            <a href="#capitulos">{copy.chaptersLabel}</a>
            <a href="#projetos">{copy.projects}</a>
            <a href="#alem-do-codigo">{copy.chapters.find(([id]) => id === 'alem-do-codigo')?.[1]}</a>
            <a href="#contato">{copy.contact}</a>
          </nav>
          <a className="button outline" href="#inicio">{copy.backToTop}</a>
        </div>
      </div>
    </footer>
  </div>;
}

function ProjectLab({ projects, unavailable, locale }: { projects: Project[]; unavailable: boolean; locale: Locale }) {
  const copy = portfolioCopy[locale];
  if (!projects.length) return <div className="empty">
    <div><h3>{unavailable ? copy.unavailable : copy.emptyProjects}</h3><p>{unavailable ? copy.retry : copy.emptyNote}</p></div>
    <a className="button outline" href={github}>GitHub</a>
  </div>;
  return <ProjectGallery locale={locale} cards={projects.map((project, index) =>
    <ProjectShowcase key={project.id} project={project} locale={locale} index={index} />
  )} />;
}

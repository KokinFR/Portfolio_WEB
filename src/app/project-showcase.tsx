import Image from 'next/image';
import type { Project } from '@/lib/portfolio-data';
import type { Locale } from '@/lib/seasons';
import { portfolioCopy } from '@/lib/portfolio-copy';
import { portfolioTools } from '@/lib/portfolio-tools';

function webLink(url: string | null) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : null;
  } catch { return null; }
}

export function ProjectShowcase({ project, locale, index }: { project: Project; locale: Locale; index: number }) {
  const en = locale === 'en';
  const copy = portfolioCopy[locale];
  const title = en ? project.title_en || project.title : project.title;
  const summary = en ? project.summary_en || project.summary : project.summary;
  const category = (en ? project.category_en || project.category : project.category) || copy.project;
  const tech = [...new Set(project.technologies ?? [])];
  const repo = webLink(project.github_url);
  const demo = webLink(project.demo_url);
  const initials = (title.match(/\p{L}[\p{L}\p{N}]*|\p{N}+/gu) ?? [])
    .slice(0, 2).map((word) => Array.from(word)[0]).join('').toLocaleUpperCase(locale);
  const sections = [
    [en ? 'Problem' : 'Problema', project.problem],
    [en ? 'Objective' : 'Objetivo', project.objective],
    [en ? 'Features' : 'Funcionalidades', project.features],
    [en ? 'Status' : 'Situação', project.project_status],
  ].filter(([, value]) => value);
  const hasDetails = sections.length > 0 || tech.length > 0 || repo || demo;

  return <article className="showcase-card" data-cover-style={index % 3}>
    <div className={`showcase-cover${project.image_url ? ' has-image' : ''}`}>
      {project.image_url
        ? <Image src={`/api/project-image/${project.id}`}
            alt={en ? project.image_alt_en || project.image_alt || '' : project.image_alt || ''}
            lang={en && !project.image_alt_en && project.image_alt ? 'pt-BR' : undefined}
            fill unoptimized sizes="(max-width: 700px) 88vw, (max-width: 1300px) 44vw, 570px" />
        : <div className="showcase-cover-placeholder" aria-hidden="true"><span>{initials}</span></div>}
      <div className="showcase-cover-meta">
        <span className="showcase-category" lang={en && !project.category_en && project.category ? 'pt-BR' : undefined}>{category}</span>
        {project.featured && <span className="showcase-featured">{copy.featured}</span>}
      </div>
      {tech.length > 0 && <ul className="showcase-cover-tags" aria-label={en ? 'Technologies' : 'Tecnologias'}>
        {tech.slice(0, 4).map((item) => {
          const tool = portfolioTools.find(({ id }) => id === item.toLowerCase());
          return <li key={item}>
            {tool && <Image src={`/tools/${tool.id}.svg`} alt="" width={14} height={14} unoptimized />}
            {item}
          </li>;
        })}
      </ul>}
    </div>
    <div className="showcase-content">
      <h3 lang={en && !project.title_en ? 'pt-BR' : undefined}>{title}</h3>
      {en && !project.summary_en && <small>{copy.originalProject}</small>}
      <p lang={en && !project.summary_en ? 'pt-BR' : undefined}>{summary}</p>
      {hasDetails && <details className="showcase-case">
        <summary aria-label={en ? `View case: ${title}` : `Ver case: ${title}`}>
          <span>{en ? 'View case' : 'Ver case'}</span><span aria-hidden="true">↗</span>
        </summary>
        <div className="case-details">
          {sections.length > 0 && <dl>{sections.map(([label, value]) => <div key={label}>
            <dt>{label}</dt><dd lang={en ? 'pt-BR' : undefined}>{value}</dd>
          </div>)}</dl>}
          {tech.length > 0 && <div className="case-technologies">
            <strong>{en ? 'Technologies' : 'Tecnologias'}</strong>
            <ul className="technology-tags">{tech.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>}
          {(repo || demo) && <div className="case-links">
            {repo && <a href={repo}>{copy.github} ↗</a>}
            {demo && <a href={demo}>{copy.demo} ↗</a>}
          </div>}
        </div>
      </details>}
    </div>
  </article>;
}

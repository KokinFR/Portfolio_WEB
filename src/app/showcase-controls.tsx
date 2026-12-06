'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import type { Locale } from '@/lib/seasons';
import { portfolioTools } from '@/lib/portfolio-tools';

export function ToolsShowcase({ locale }: { locale: Locale }) {
  const en = locale === 'en';
  const [paused, setPaused] = useState(false);
  const icons = () => portfolioTools.map(({ id, name, color }) => <li key={id}>
    <span className="tool-icon" style={{ backgroundColor: color }}>
      <Image src={`/tools/${id}.svg`} alt="" width={30} height={30} loading="eager" unoptimized />
    </span>
    <span>{name}</span>
  </li>);

  return <section className="tools-showcase" data-paused={paused} aria-labelledby="tools-heading">
    <div className="tools-heading-row">
      <h2 id="tools-heading">{en ? 'Tools I use' : 'Ferramentas que uso'}</h2>
      <button className="tools-motion" type="button" aria-controls="tools-showcase-list" onClick={() => setPaused(!paused)}>
        {en ? (paused ? 'Resume motion' : 'Pause motion') : (paused ? 'Retomar movimento' : 'Pausar movimento')}
      </button>
    </div>
    <div className="tools-window">
      <div className="tools-track">
        <ul id="tools-showcase-list">{icons()}</ul>
        <ul className="tools-repeat" aria-hidden="true">{icons()}</ul>
      </div>
    </div>
  </section>;
}

export function ProjectGallery({ locale, cards }: { locale: Locale; cards: ReactNode[] }) {
  const en = locale === 'en';
  const [visible, setVisible] = useState(4);

  return <>
    <div className="showcase-grid" id="project-gallery">{cards.slice(0, visible)}</div>
    {cards.length > 4 && <div className="showcase-pagination">
      <p role="status">{en ? `${Math.min(visible, cards.length)} of ${cards.length} projects` : `${Math.min(visible, cards.length)} de ${cards.length} projetos`}</p>
      <button type="button" className="button outline" aria-controls="project-gallery" aria-disabled={visible >= cards.length}
        onClick={() => setVisible((count) => Math.min(count + 4, cards.length))}>
        {visible < cards.length ? (en ? 'Show more projects' : 'Ver mais projetos') : (en ? 'All projects visible' : 'Todos os projetos visíveis')}
      </button>
    </div>}
  </>;
}

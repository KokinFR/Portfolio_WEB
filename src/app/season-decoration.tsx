import type { CSSProperties } from 'react';
import type { Theme } from '@/lib/seasons';

const decorations = {
  default: null,
  christmas: { header: 'lights', atmosphere: 'snow', hero: 'pine', project: '✦' },
  'new-year': { header: 'glints', atmosphere: 'sparks', hero: 'burst', project: '✧' },
  halloween: { header: 'embers', atmosphere: 'mist', hero: 'moon', project: '◒' },
  carnival: { header: 'confetti', atmosphere: 'ribbons', hero: 'fan', project: '◇' },
  technology: { header: 'signal', atmosphere: 'nodes', hero: 'grid', project: '⌁' },
} as const satisfies Record<Theme, { header: string; atmosphere: string; hero: string; project: string } | null>;

export function SeasonDecoration({ theme, placement }: {
  theme: Theme;
  placement: 'header' | 'atmosphere' | 'hero' | 'project';
}) {
  const design = decorations[theme];
  if (!design) return null;

  if (placement === 'header') {
    return <div className="season-trim" data-ornament={design.header} aria-hidden="true">
      <div className="season-trim-track">
        {Array.from({ length: 17 }, (_, index) => <span key={index} />)}
      </div>
    </div>;
  }

  if (placement === 'atmosphere') {
    return <div className="season-atmosphere" data-ornament={design.atmosphere} aria-hidden="true">
      {Array.from({ length: 24 }, (_, index) => {
        const style = {
          '--x': `${(index * 37 + 7) % 100}%`,
          '--y': `${(index * 23 + 11) % 95}%`,
          '--size': `${2 + index % 4}px`,
          '--duration': `${11 + index % 8}s`,
          '--delay': `-${(index * 3) % 12}s`,
        } as CSSProperties;
        return <span key={index} style={style} />;
      })}
    </div>;
  }

  if (placement === 'hero') {
    return <div className="season-hero-art" data-ornament={design.hero} aria-hidden="true">
      <span className="season-hero-symbol" />
      <span className="season-hero-star">✦</span>
      <span className="season-hero-spark">✧</span>
    </div>;
  }

  return <span className="season-project-accent" aria-hidden="true">{design.project}</span>;
}

'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

type Destination = { id: string; label: string };

export function PortfolioNavigation({ brand, label, destinations, children }: {
  brand: string; label: string; destinations: Destination[]; children: ReactNode;
}) {
  const header = useRef<HTMLElement>(null);
  const [active, setActive] = useState(destinations[0].id);

  useEffect(() => {
    let frame = 0;
    const sections = destinations.map(({ id }) => document.getElementById(id));
    function update() {
      frame = 0;
      const edge = (header.current?.getBoundingClientRect().height ?? 0) + 105;
      let index = 0;
      sections.forEach((section, i) => {
        if (section && section.getBoundingClientRect().top <= edge) index = i;
      });
      setActive(destinations[index].id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
    };
  }, [destinations]);

  return <header className="portfolio-masthead" ref={header}>
    <div className="header wrap">
      <a className="brand" href="#inicio" aria-label={brand}>FR<span>.</span></a>
      <nav className="portfolio-nav" aria-label={label}>
        {destinations.map(({ id, label: item }) => <a
          key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}
        >{item}</a>)}
      </nav>
      {children}
    </div>
  </header>;
}

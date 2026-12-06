'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { dateInSaoPaulo, type Locale } from '@/lib/seasons';

export function RefreshSeason({ day }: { day: string }) {
  const router = useRouter();
  useEffect(() => {
    let requested = day;
    const refresh = () => {
      const today = dateInSaoPaulo();
      if (!document.hidden && today !== requested) {
        requested = today;
        router.refresh();
      }
    };
    const timer = setInterval(refresh, 30_000);
    document.addEventListener('visibilitychange', refresh);
    refresh();
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [day, router]);
  return null;
}

export function Experience({ locale, chapterIds, preview }: { locale: Locale; chapterIds: string[]; preview: boolean }) {
  const en = locale === 'en';
  const [progress, setProgress] = useState(true);
  const [effects, setEffects] = useState(true);
  const [visited, setVisited] = useState<string[]>([]);

  useEffect(() => {
    function hydrate() {
      try {
        setProgress(localStorage.getItem('portfolio-progress') !== 'off');
        setEffects(localStorage.getItem('portfolio-effects') !== 'off');
      } catch { /* Private browsing may block storage. */ }
    }
    const timer = window.setTimeout(hydrate, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    function record() {
      const id = location.hash.slice(1);
      if (!preview && progress && chapterIds.includes(id)) {
        setVisited((previous) => previous.includes(id) ? previous : [...previous, id]);
      }
    }
    const timer = window.setTimeout(record, 0);
    window.addEventListener('hashchange', record);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('hashchange', record);
    };
  }, [chapterIds, progress, preview]);

  useEffect(() => {
    document.documentElement.classList.toggle('effects-off', !effects);
    return () => document.documentElement.classList.remove('effects-off');
  }, [effects]);

  function savePreference(key: 'progress' | 'effects', checked: boolean) {
    if (key === 'progress') setProgress(checked);
    else setEffects(checked);
    try { if (!preview) localStorage.setItem(`portfolio-${key}`, checked ? 'on' : 'off'); } catch { /* Keep it in memory. */ }
  }

  return <div className="experience wrap">
    {progress && <div className="progress-indicator">
      <label htmlFor="chapter-progress">{en ? 'Exploration' : 'Exploração'}</label>
      <progress id="chapter-progress" max={chapterIds.length} value={visited.length} />
      <span>{visited.length}/{chapterIds.length}</span>
      {visited.includes('jornada') && <span className="achievement">{en ? 'Researcher' : 'Pesquisador'}</span>}
      {visited.includes('projetos') && <span className="achievement">{en ? 'Builder' : 'Desenvolvedor'}</span>}
      {visited.length === chapterIds.length && <span className="achievement">{en ? 'Explorer' : 'Explorador'}</span>}
    </div>}
    <details className="experience-options">
      <summary>{en ? 'Preferences' : 'Preferências'}</summary>
      <label><input type="checkbox" checked={progress} onChange={(event) => savePreference('progress', event.target.checked)} /> {en ? 'Progress and achievements' : 'Progresso e conquistas'}</label>
      <label><input type="checkbox" checked={effects} onChange={(event) => savePreference('effects', event.target.checked)} /> {en ? 'Visual effects' : 'Efeitos visuais'}</label>
    </details>
  </div>;
}

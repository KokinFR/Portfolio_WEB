'use client';

import { useEffect, useRef, useState } from 'react';

const labels = {
  pt: {
    play: 'Ouvir apresentação', pause: 'Pausar', resume: 'Continuar', stop: 'Parar',
    preparing: 'Preparando narração…', speaking: 'Narrando', paused: 'Narração pausada',
    finished: 'Narração concluída.', stopped: 'Narração interrompida.',
    unsupported: 'Este navegador não oferece narração. Leia a transcrição abaixo.',
    unavailable: 'Nenhuma voz em português brasileiro está disponível neste dispositivo. Leia a transcrição abaixo.',
    failed: 'O navegador não conseguiu reproduzir a narração. Tente de novo ou leia a transcrição.',
    voice: 'Voz', defaultVoice: 'Automática', volume: 'Volume', transcript: 'Ler transcrição',
    context: 'Narrar ao abrir um capítulo', controls: 'Apresentador de voz',
    settings: 'Configurar narração', enable: 'Ativar narração', off: 'Narração desativada.',
  },
  en: {
    play: 'Listen to the introduction', pause: 'Pause', resume: 'Resume', stop: 'Stop',
    preparing: 'Preparing narration…', speaking: 'Narrating', paused: 'Narration paused',
    finished: 'Narration complete.', stopped: 'Narration stopped.',
    unsupported: 'This browser does not support narration. You can read the transcript below.',
    unavailable: 'No English voice is available on this device. You can read the transcript below.',
    failed: 'The browser could not play the narration. Try again or read the transcript.',
    voice: 'Voice', defaultVoice: 'Automatic', volume: 'Volume', transcript: 'Read transcript',
    context: 'Narrate when opening a chapter', controls: 'Voice presenter',
    settings: 'Narration settings', enable: 'Enable narration', off: 'Narration turned off.',
  },
};

type Status = 'ready' | 'preparing' | 'speaking' | 'paused' | 'finished' | 'stopped' | 'unavailable' | 'failed';
type Locale = keyof typeof labels;

function engine() {
  if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
    return window.speechSynthesis;
  }
}

function matchingVoices(voices: SpeechSynthesisVoice[], locale: Locale) {
  return voices.filter((voice) => {
    const language = voice.lang.replaceAll('_', '-').toLowerCase();
    return locale === 'pt' ? language === 'pt-br' : language === 'en' || language.startsWith('en-');
  }).sort((a, b) => Number(b.localService) - Number(a.localService));
}

export function Presenter({ locale, introduction, chapters }: {
  locale: Locale; introduction: string; chapters: Record<string, string>;
}) {
  const copy = labels[locale];
  const [supported, setSupported] = useState<boolean | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selection, setSelection] = useState('');
  const [volume, setVolume] = useState(85);
  const [context, setContext] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [status, setStatus] = useState<Status>('ready');
  const [script, setScript] = useState<string | null>(null);
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const synth = engine();
    const refresh = () => setVoices(matchingVoices(synth?.getVoices() ?? [], locale));
    const init = window.setTimeout(() => {
      setSupported(Boolean(synth));
      refresh();
    }, 0);
    synth?.addEventListener('voiceschanged', refresh);
    return () => {
      clearTimeout(init);
      clearTimeout(timeout.current);
      synth?.removeEventListener('voiceschanged', refresh);
      if (active.current) {
        active.current = null;
        synth?.cancel();
      }
    };
  }, [locale]);

  function stop() {
    clearTimeout(timeout.current);
    active.current = null;
    engine()?.cancel();
    setStatus('stopped');
  }

  function speak(text: string) {
    if (!enabled) return;
    const synth = engine();
    if (!synth) {
      setSupported(false);
      return;
    }
    const available = synth.getVoices();
    const candidates = matchingVoices(available, locale);
    clearTimeout(timeout.current);
    active.current = null;
    synth.cancel();
    if (synth.paused) synth.resume();
    setScript(text);
    if (available.length && !candidates.length) {
      setStatus('unavailable');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale === 'pt' ? 'pt-BR' : 'en-US';
    utterance.volume = volume / 100;
    const voice = candidates.find((candidate) => candidate.voiceURI === selection) ?? candidates[0];
    if (voice) utterance.voice = voice;

    function reflect(next: Status, ended = false) {
      if (active.current !== utterance) return;
      clearTimeout(timeout.current);
      if (ended) active.current = null;
      setStatus(next);
    }
    utterance.onstart = () => reflect('speaking');
    utterance.onpause = () => reflect('paused');
    utterance.onresume = () => reflect('speaking');
    utterance.onend = () => reflect('finished', true);
    utterance.onerror = (event) => reflect(
      ['language-unavailable', 'voice-unavailable'].includes(event.error) ? 'unavailable' : 'failed',
      true,
    );
    active.current = utterance;
    setStatus('preparing');
    timeout.current = setTimeout(() => {
      if (active.current !== utterance) return;
      active.current = null;
      synth.cancel();
      setStatus('failed');
    }, 9000);
    try {
      synth.speak(utterance);
    } catch {
      reflect('failed', true);
    }
  }

  useEffect(() => {
    if (!enabled || !context) return;
    const followChapter = () => {
      const text = chapters[window.location.hash.slice(1)];
      if (text) speak(text);
    };
    window.addEventListener('hashchange', followChapter);
    return () => window.removeEventListener('hashchange', followChapter);
  });

  const playing = status === 'preparing' || status === 'speaking' || status === 'paused';
  return <section className="presenter" aria-label={copy.controls}>
    <div className="actions presenter-actions">
      <button className="button primary" type="button" onClick={() => speak(introduction)} disabled={supported === false || !enabled}>
        <span aria-hidden="true">▷</span> {copy.play}
      </button>
      {playing && <>
        <button className="button outline" type="button" disabled={status === 'preparing'} onClick={() => {
          const synth = engine();
          if (!synth) return;
          if (status === 'paused') {
            synth.resume();
            if (!synth.paused) setStatus('speaking');
          } else {
            synth.pause();
            if (synth.paused) setStatus('paused');
          }
        }}>{status === 'paused' ? copy.resume : copy.pause}</button>
        <button className="button outline" type="button" onClick={stop}>{copy.stop}</button>
      </>}
    </div>
    <p className="presenter-status" role="status">
      {supported === false ? copy.unsupported : !enabled ? copy.off : status === 'ready' ? '' : copy[status]}
    </p>
    <details className="presenter-details">
      <summary>{copy.transcript}</summary>
      <p lang={locale === 'pt' ? 'pt-BR' : 'en'}>{script ?? introduction}</p>
    </details>
    {supported && <details className="presenter-details">
      <summary>{copy.settings}</summary>
      <div className="presenter-settings">
        <label><input type="checkbox" checked={enabled} onChange={(event) => {
          setEnabled(event.target.checked);
          if (!event.target.checked && active.current) stop();
        }} /> {copy.enable}</label>
        {voices.length > 0 && <label>{copy.voice}
          <select value={selection} onChange={(event) => setSelection(event.target.value)}>
            <option value="">{copy.defaultVoice}</option>
            {voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>)}
          </select>
        </label>}
        <label>{copy.volume} <input type="range" min="0" max="100" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /></label>
        <label className="inline-check"><input type="checkbox" checked={context} disabled={!enabled} onChange={(event) => {
          setContext(event.target.checked);
          if (!event.target.checked && active.current) stop();
        }} /> {copy.context}</label>
      </div>
    </details>}
  </section>;
}

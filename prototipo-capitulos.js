const chapters = [
  { key: 'sobre', title: 'Quem sou', intro: 'Sou Francisco Rafael Batista Vieira. Estou concluindo Ciência da Computação e tenho interesse em inteligência artificial, desenvolvimento de software e automação.' },
  { key: 'habilidades', title: 'Habilidades', intro: 'Tecnologias que uso para desenvolver aplicações, explorar dados e experimentar formas de automatizar tarefas.' },
  { key: 'projetos', title: 'Laboratório de projetos', intro: 'Uma seleção de pesquisas, protótipos e trabalhos acadêmicos em software, dados e inteligência artificial.' },
  { key: 'jornada', title: 'Jornada acadêmica', intro: 'Minha trajetória em Ciência da Computação na Faculdade Católica da Paraíba e a pesquisa que estou desenvolvendo no TCC.' },
  { key: 'desafios', title: 'Próximos desafios', intro: 'Quero aprofundar meus estudos em IA aplicada e construir software que resolva problemas práticos.' },
];

const projects = [
  {
    key: 'fcf', title: 'Observatório FCF', category: 'Dados', status: 'Pesquisa de TCC',
    summary: 'Aplicação de pesquisa que organiza demonstrações financeiras da CVM e dados de companhias da B3 para estudar Free Cash Flow Yield.',
    stack: ['Python', 'Pandas', 'Dados da CVM'],
    url: 'https://github.com/KokinFR/Tcc_Free_Cash_Flow_Yield',
  },
  {
    key: 'obs', title: 'ORQ-OBS', category: 'Software', status: 'Exemplo acadêmico',
    summary: 'Exemplo de arquitetura de sistemas distribuídos com mensageria, orquestração e monitoramento.',
    stack: ['Docker', 'Kubernetes', 'Kafka', 'Prometheus'],
    url: 'https://github.com/KokinFR/ORQ-OBS',
  },
  {
    key: 'ia', title: 'Kokin_V1', category: 'IA', status: 'Em desenvolvimento',
    summary: 'Assistente que explora o uso de contexto de projetos e de automação supervisionada em fluxos de desenvolvimento.',
    stack: ['Python', 'Obsidian', 'MCP'],
  },
];

const page = document.querySelector('main');
const visited = new Set();
const preferences = { progress: true, effects: true, sound: true };
const introduction = 'Olá! Sou o apresentador deste portfólio. Francisco Rafael está concluindo Ciência da Computação na Faculdade Católica da Paraíba e tem interesse em inteligência artificial, desenvolvimento de software e automação. Você pode explorar os capítulos para conhecer sua formação, projetos e próximos desafios.';

const christmas = {
  name: 'Natal', theme: 'natal', start: '2026-12-18', end: '2026-12-27', priority: '10',
  region: 'br', message: 'Boas festas! Fique à vontade para explorar minha trajetória.',
  effects: true, narration: false,
};
let eventDraft = { ...christmas };
let eventPreview = null;
let currentRoute = '';
let voiceState = 'ready';
let voiceScript = introduction;
let contextVoice = false;

const escapeText = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function chapterLinks(active = '') {
  return `<nav class="chapter-grid" aria-label="Capítulos do portfólio">${chapters.map(({ key, title }, index) => `
    <a href="#${key}" class="chapter-link" ${key === active ? 'aria-current="page"' : ''}>
      <span class="label">0${index + 1} <span aria-hidden="true">↗</span></span><strong>${title}</strong>
    </a>`).join('')}</nav>`;
}

function tags(items) {
  return `<ul class="tags" aria-label="Tecnologias">${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
}

function cover(key) {
  const graphic = {
    fcf: `<div class="bars">${[32, 49, 41, 68, 57, 81, 91].map((height) => `<span style="--height:${height}%"></span>`).join('')}</div>`,
    obs: '<div class="diagram"><span>Gateway</span> → <span>Serviços</span> → <span>Métricas</span></div>',
    ia: `<div class="wave">${[9, 19, 30, 47, 67, 48, 34, 47, 62, 34, 20, 9].map((height) => `<span style="--height:${height}px"></span>`).join('')}</div>`,
  };
  const title = { fcf: 'OBSERVATÓRIO FCF', obs: 'SISTEMAS DISTRIBUÍDOS', ia: 'ASSISTENTE DE PROJETOS' };
  return `<div class="cover cover-${key}" aria-hidden="true"><div class="cover-window">
    <div class="window-title"><span>${title[key]}</span><span>● ● ●</span></div>${graphic[key]}
  </div></div>`;
}

function projectCard(project, featured = false) {
  return `<article class="project${featured ? ' featured' : ''}" data-category="${project.category}">
    ${cover(project.key)}
    <div class="project-copy">
      <p class="eyebrow">${project.category} · ${project.status}</p>
      <h3>${project.title}</h3>
      <p class="muted">${project.summary}</p>${tags(project.stack)}
      ${project.url ? `<a href="${project.url}">Ver repositório <span aria-hidden="true">↗</span></a>` : ''}
    </div>
  </article>`;
}

function voiceButton(label) {
  return preferences.sound ? `<button type="button" class="button secondary" data-voice>▷ &nbsp;${label}</button>` : '';
}

function home() {
  return `<div class="shell">
    <section class="hero" aria-labelledby="home-title">
      <div>
        <p class="eyebrow">Desenvolvimento de software · IA aplicada</p>
        <h1 id="home-title">Francisco<br>Rafael<span>.</span></h1>
        <p class="hero-copy">Estudante de Ciência da Computação. Exploro inteligência artificial, automação e dados por meio de projetos acadêmicos e pessoais.</p>
        <div class="actions"><a class="button primary" href="#projetos">Explorar projetos <span aria-hidden="true">↗</span></a>${voiceButton('Ouvir apresentação')}</div>
      </div>
      <aside class="hero-art" aria-label="Formação acadêmica">
        <div class="orbit" aria-hidden="true"></div>
        <p class="label art-index">Formação</p>
        <strong>Ciência da Computação</strong>
        <p>Faculdade Católica da Paraíba · 8º período</p>
      </aside>
    </section>
    <section class="section" id="lista-capitulos">
      <div class="section-head"><h2>Explore por capítulos.</h2><p class="muted">Escolha por onde começar.</p></div>
      ${chapterLinks()}
    </section>
    <section class="section" aria-labelledby="featured-title">
      <div class="section-head"><h2 id="featured-title">Projeto em destaque.</h2><a href="#projetos">Ver laboratório ↗</a></div>
      <div class="project-grid">${projectCard(projects[0], true)}</div>
      <p class="muted admin-note">Capa ilustrativa para aprovação do layout.</p>
    </section>
  </div>`;
}

const chapterContent = {
  sobre: `<div class="split">
    <section class="panel"><h2>Minha trajetória</h2><p class="muted">A graduação me deu espaço para explorar desde aplicações e APIs até pesquisas com dados financeiros. Tenho interesse em levar essa experiência a projetos de software, IA e automação.</p></section>
    <section class="panel"><h2>Áreas de interesse</h2>${tags(['IA aplicada', 'Python', 'Automação', 'Análise de dados'])}</section>
  </div>`,
  habilidades: `<div class="split">
    <section class="panel"><h2>Programação e dados</h2><p class="muted">Exploração de dados e desenvolvimento de aplicações em projetos acadêmicos.</p>${tags(['Python', 'Pandas'])}</section>
    <section class="panel"><h2>Sistemas e ferramentas</h2><p class="muted">Construção de APIs, versionamento e estudos de sistemas distribuídos.</p>${tags(['FastAPI', 'Git', 'GitHub', 'Docker', 'Kafka'])}</section>
  </div>`,
  projetos: `<div class="filters" aria-label="Filtrar projetos">
      ${['Todos', 'Dados', 'Software', 'IA'].map((filter) => `<button class="filter" data-filter="${filter}" aria-pressed="${filter === 'Todos'}">${filter}</button>`).join('')}
    </div>
    <p class="muted admin-note" id="project-count" aria-live="polite">3 exemplos · capas ilustrativas</p>
    <div class="project-grid">${projects.map((project, index) => projectCard(project, index === 0)).join('')}</div>`,
  jornada: `<div class="split">
    <section class="panel"><h2>Faculdade Católica da Paraíba</h2><ul class="timeline">
      <li><strong>Graduação em andamento</strong><p class="muted">8º e último período de Ciência da Computação.</p></li>
      <li><strong>15 de dezembro de 2026</strong><p class="muted">Conclusão prevista do curso.</p></li>
      <li><strong>Fevereiro de 2027</strong><p class="muted">Colação de grau prevista.</p></li>
    </ul></section>
    <section class="panel"><h2>Pesquisa de TCC</h2><p class="muted">Análise de dados de companhias da B3 com foco em Free Cash Flow Yield.</p><div class="actions"><a class="button secondary" href="#projetos">Ver no laboratório ↗</a></div></section>
  </div>`,
  desafios: `<div class="split">
    <section class="panel"><h2>IA aplicada e automação</h2><p class="muted">Explorar assistentes, integração de ferramentas e fluxos de automação supervisionada.</p></section>
    <section class="panel"><h2>Desenvolvimento e dados</h2><p class="muted">Buscar oportunidades para colaborar em software e ganhar experiência com problemas reais.</p><div class="actions"><a class="button secondary" href="#contato">Ir para contato ↗</a></div></section>
  </div>`,
};

function chapterView(chapter) {
  return `<div class="shell">
    <div class="chapter-strip">${chapterLinks(chapter.key)}</div>
    <div class="chapter-heading">
      <h1>${chapter.title}<span>.</span></h1>
      <p class="chapter-intro">${chapter.intro}</p>
      <div class="actions">${voiceButton('Ouvir capítulo')}</div>
    </div>
    <div class="chapter-body">${chapterContent[chapter.key]}</div>
  </div>`;
}

function contact() {
  return `<div class="shell"><section class="chapter-heading contact-box">
    <div><h1>Contato<span>.</span></h1><p class="muted">Vamos conversar sobre software, IA e dados.</p></div>
    <a class="button primary" href="https://github.com/KokinFR">GitHub de Francisco ↗</a>
  </section></div>`;
}

function adminNav(active) {
  return `<nav class="admin-nav" aria-label="Navegação administrativa">
    <a class="logo" href="#inicio" aria-label="Voltar ao portfólio">FR<span>.</span></a>
    <a href="#admin" ${active === 'events' ? 'aria-current="page"' : ''}>Temporadas e eventos</a>
    <a href="#admin-projetos" ${active === 'projects' ? 'aria-current="page"' : ''}>Projetos e capas</a>
    <a href="#projetos">Ver laboratório ↗</a>
  </nav>`;
}

function adminProjects() {
  return `<div class="shell admin-layout">${adminNav('projects')}
    <div>
      <div class="admin-title">
        <p class="eyebrow">Painel administrativo</p><h1>Projetos e capas<span>.</span></h1>
        <p class="muted">Visualize a ficha de cadastro antes de aprovar um projeto.</p>
      </div>
      <div class="admin-cards">
        <section class="panel"><h2>Ficha do projeto</h2>
          <div class="form-fields">
            <label>Nome <input value="Observatório FCF"></label>
            <label>Descrição <textarea rows="3">${projects[0].summary}</textarea></label>
            <label>Tecnologias <input value="Python, Pandas, Dados da CVM"></label>
            <label>Imagem de capa <input type="file" accept="image/png,image/jpeg,image/webp" id="cover-file"></label>
            <label>Texto alternativo da imagem <input placeholder="Descreva o que aparece na capa"></label>
          </div>
          <p class="muted admin-note">O arquivo fica no seu navegador durante a prévia.</p>
        </section>
        <section class="panel"><h2>Prévia da capa</h2>
          <div class="cover-preview" id="cover-preview">${cover('fcf')}</div>
          <p><strong>Rascunho</strong> <span class="muted">· aguardando aprovação</span></p>
        </section>
      </div>
    </div>
  </div>`;
}

function admin() {
  const draft = eventDraft;
  return `<div class="shell admin-layout">
    ${adminNav('events')}
    <div>
      <div class="admin-title">
        <p class="eyebrow">Painel administrativo</p><h1>Temporadas e eventos<span>.</span></h1>
        <p class="muted">Configure um evento e veja como ele aparece no portfólio.</p>
      </div>
      <div class="admin-cards">
        <section class="panel" aria-labelledby="events-title">
          <h2 id="events-title">Calendário</h2><p class="muted">Português brasileiro · Brasil · America/Sao_Paulo</p>
          <ul class="event-list"><li><div><strong>Natal</strong><small>18 a 27 de dezembro de 2026 · Exemplo</small></div>
            <button class="button secondary" type="submit" form="season-form" name="preview" value="theme" formnovalidate>Testar Natal</button>
          </li></ul>
          <button class="button secondary" type="button" data-new-event>Novo evento</button>
          <p class="muted admin-note">Datas de exemplo. Nesta prévia, a aprovação e a publicação aparecem somente como estados do painel.</p>
        </section>
        <section class="panel" aria-labelledby="preview-title">
          <h2 id="preview-title">Configurar prévia</h2>
          <form class="form-fields" id="season-form">
            <label>Nome <input name="name" required maxlength="60" value="${escapeText(draft.name)}"></label>
            <div class="date-fields">
              <label>Início <input name="start" type="date" required value="${escapeText(draft.start)}"></label>
              <label>Último dia <input name="end" type="date" required value="${escapeText(draft.end)}"></label>
            </div>
            <div class="date-fields">
              <label>Tema <select name="theme"><option value="natal" ${draft.theme === 'natal' ? 'selected' : ''}>Natal</option><option value="padrao" ${draft.theme === 'padrao' ? 'selected' : ''}>Padrão</option></select></label>
              <label>Prioridade <input name="priority" type="number" value="${escapeText(draft.priority)}"></label>
            </div>
            <div class="date-fields">
              <label>Região <select name="region"><option value="br">Brasil</option><option value="global" ${draft.region === 'global' ? 'selected' : ''}>Global</option></select></label>
              <label>Publicação <input readonly value="Rascunho · prévia"></label>
            </div>
            <label>Mensagem <textarea name="message" rows="2" maxlength="180">${escapeText(draft.message)}</textarea></label>
            <label>Fonte oficial (para eventos tecnológicos) <input name="source" type="url" placeholder="https://" value="${escapeText(draft.source ?? '')}"></label>
            <label class="check"><input type="checkbox" name="effects" ${draft.effects ? 'checked' : ''}> Efeitos visuais</label>
            <label class="check"><input type="checkbox" name="narration" ${draft.narration ? 'checked' : ''}> Incluir mensagem na narração</label>
            <label>Simular visita em <input name="date" type="date" required value="${escapeText(draft.date ?? '2026-12-24')}"></label>
            <button class="button primary" type="submit" name="preview" value="date">Visualizar como visitante ↗</button>
          </form>
        </section>
      </div>
    </div>
  </div>`;
}

function updateProgress() {
  document.querySelector('#progress').hidden = !preferences.progress || currentRoute.startsWith('admin');
  document.querySelector('#discovery').value = visited.size;
  document.querySelector('#progress-count').textContent = `${visited.size} de ${chapters.length}`;
}

function updatePreview() {
  const show = Boolean(eventPreview && !currentRoute.startsWith('admin'));
  const active = show && eventPreview.active;
  document.querySelector('#preview-banner').hidden = !show;
  document.body.classList.toggle('christmas', active && eventPreview.theme === 'natal');
  document.body.classList.toggle('quiet', !preferences.effects || (active && !eventPreview.effects));

  if (show) {
    const date = eventPreview.date?.split('-').reverse().join('/');
    document.querySelector('#preview-label').textContent = `Prévia privada · ${active ? eventPreview.name : 'Tema padrão'}${date ? ` · ${date}` : ''}`;
  }
  if (active && eventPreview.message) {
    const greeting = document.createElement('p');
    greeting.className = 'shell season-greeting';
    greeting.textContent = eventPreview.message;
    page.prepend(greeting);
  }
}

function draw(moveFocus = false) {
  const hash = location.hash.slice(1);
  const chapter = chapters.find((item) => item.key === hash);
  currentRoute = chapter?.key ?? (['admin', 'admin-projetos', 'contato', 'capitulos'].includes(hash) ? hash : 'inicio');
  const isAdmin = currentRoute.startsWith('admin');
  if (chapter && preferences.progress && !eventPreview) visited.add(chapter.key);
  document.querySelector('#public-header').hidden = isAdmin;
  document.querySelector('#public-footer').hidden = isAdmin;
  const viewSwitch = document.querySelector('#view-switch');
  viewSwitch.href = isAdmin ? '#inicio' : '#admin';
  viewSwitch.textContent = isAdmin ? 'Ver portfólio ↗' : 'Ver painel de temporadas ↗';
  document.querySelectorAll('.header nav a').forEach((link) => {
    if (link.hash === `#${currentRoute}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (isAdmin) page.innerHTML = currentRoute === 'admin' ? admin() : adminProjects();
  else if (chapter) page.innerHTML = chapterView(chapter);
  else page.innerHTML = currentRoute === 'contato' ? contact() : home();
  updateProgress();
  updatePreview();
  if (moveFocus) {
    page.focus({ preventScroll: true });
    if (currentRoute === 'capitulos') document.querySelector('#lista-capitulos').scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }
  if (chapter && contextVoice && preferences.sound) {
    const contextStatus = document.createElement('p');
    contextStatus.className = 'muted admin-note';
    contextStatus.textContent = 'Narração contextual selecionada · áudio simulado na prévia';
    page.querySelector('.chapter-heading .actions').after(contextStatus);
  }
}

function drawVoice() {
  const play = document.querySelector('#voice-play');
  play.textContent = { ready: 'Iniciar', playing: 'Pausar', paused: 'Continuar', stopped: 'Reiniciar' }[voiceState];
  document.querySelector('#voice-status').textContent = {
    ready: 'Pronto para iniciar', playing: 'Em reprodução · simulação',
    paused: 'Pausado', stopped: 'Apresentação encerrada',
  }[voiceState];
  document.querySelector('#voice-stop').disabled = !['playing', 'paused'].includes(voiceState);
  document.querySelector('#transcript').textContent = voiceScript;
}

page.addEventListener('click', (event) => {
  const voice = event.target.closest('[data-voice]');
  if (voice) {
    voiceState = 'ready';
    const chapter = chapters.find(({ key }) => key === currentRoute);
    const greeting = eventPreview?.active && eventPreview.narration ? eventPreview.message : '';
    voiceScript = [greeting, chapter?.intro ?? introduction].filter(Boolean).join(' ');
    drawVoice();
    document.querySelector('#voice-dialog').showModal();
  }
  const filter = event.target.closest('[data-filter]');
  if (filter) {
    const selection = filter.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((button) => button.setAttribute('aria-pressed', String(button === filter)));
    let count = 0;
    document.querySelectorAll('[data-category]').forEach((card) => {
      card.hidden = selection !== 'Todos' && selection !== card.dataset.category;
      if (!card.hidden) count++;
    });
    document.querySelector('#project-count').textContent = `${count} ${count === 1 ? 'exemplo' : 'exemplos'} · capas ilustrativas`;
  }
  if (event.target.closest('[data-new-event]')) {
    eventDraft = { ...christmas, name: '', theme: 'padrao', message: '' };
    draw();
    document.querySelector('[name="name"]').focus();
  }
});

page.addEventListener('submit', (event) => {
  if (event.target.id !== 'season-form') return;
  event.preventDefault();
  const form = new FormData(event.target);
  const force = event.submitter?.value === 'theme';
  if (force) {
    eventDraft = { ...christmas };
  } else {
    const start = form.get('start');
    const end = form.get('end');
    if (start > end) {
      const endField = event.target.elements.end;
      endField.setCustomValidity('Escolha uma data igual ou posterior ao início.');
      endField.reportValidity();
      endField.addEventListener('input', () => endField.setCustomValidity(''), { once: true });
      return;
    }
    eventDraft = { ...Object.fromEntries(form), effects: form.has('effects'), narration: form.has('narration') };
  }
  const date = force ? null : form.get('date');
  eventPreview = {
    ...eventDraft, date,
    active: force || (date >= eventDraft.start && date <= eventDraft.end),
  };
  location.hash = 'inicio';
});

page.addEventListener('change', (event) => {
  if (event.target.id !== 'cover-file') return;
  const file = event.target.files[0];
  if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return;
  const image = new Image();
  const url = URL.createObjectURL(file);
  image.onload = () => {
    document.querySelector('#cover-preview')?.replaceChildren(image);
    URL.revokeObjectURL(url);
  };
  image.onerror = () => URL.revokeObjectURL(url);
  image.alt = 'Prévia da capa selecionada';
  image.src = url;
});
document.querySelector('#view-switch').addEventListener('click', () => { eventPreview = null; });
document.querySelector('#preview-banner a').addEventListener('click', () => { eventPreview = null; });
document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  page.focus();
  page.scrollIntoView();
});
document.querySelector('#settings-button').addEventListener('click', () => document.querySelector('#settings-dialog').showModal());
for (const key of Object.keys(preferences)) {
  document.querySelector(`#allow-${key}`).addEventListener('change', (event) => {
    preferences[key] = event.target.checked;
    draw();
  });
}
document.querySelector('#achievement-button').addEventListener('click', () => {
  const achievements = [
    ['Explorador', 'Visite os cinco capítulos.', visited.size === chapters.length],
    ['Desenvolvedor', 'Visite o laboratório de projetos.', visited.has('projetos')],
    ['Pesquisador', 'Visite a jornada acadêmica.', visited.has('jornada')],
  ];
  document.querySelector('#achievement-list').innerHTML = achievements.map(([title, description, unlocked]) =>
    `<li><strong>${title}</strong> · ${unlocked ? 'Alcançada' : description}</li>`).join('');
  document.querySelector('#achievements-dialog').showModal();
});
document.querySelector('#voice-play').addEventListener('click', () => {
  voiceState = voiceState === 'playing' ? 'paused' : 'playing';
  drawVoice();
});
document.querySelector('#voice-stop').addEventListener('click', () => {
  voiceState = 'stopped';
  drawVoice();
});
document.querySelector('#context-voice').addEventListener('change', (event) => {
  contextVoice = event.target.checked;
});
window.addEventListener('hashchange', () => draw(true));
draw(Boolean(location.hash));

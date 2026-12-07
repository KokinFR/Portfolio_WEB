type Bilingual<T> = { pt: T; en: T };

type Interest = {
  id: string;
  content: Bilingual<{ title: string; subtitle: string; description: string }>;
  activities: { icon: string; label: string | Bilingual<string> }[];
};

type Study = {
  id: string;
  content: Bilingual<{ title: string; goal: string; practice?: string }>;
};

export type PortfolioEvent = {
  id: string;
  date: `${number}-${number}-${number}`;
  content: Bilingual<{ name: string; location: string }>;
  officialUrl?: string;
};

export const interests: Interest[] = [
  {
    id: 'gaming',
    content: {
      pt: {
        title: 'Jogos',
        subtitle: 'Meu lazer favorito',
        description: 'Gosto de jogos de tiro em primeira pessoa (FPS), jogos com história, estratégia em tempo real online (MMORTS) e jogos de tabuleiro. Nas partidas em equipe, gosto da comunicação rápida e de testar estratégias. Quando perco, tento entender o que posso melhorar para a próxima partida.',
      },
      en: {
        title: 'Gaming',
        subtitle: 'My favorite pastime',
        description: 'I enjoy first-person shooters (FPS), story-driven games, massively multiplayer online real-time strategy games (MMORTS), and board games. In team matches, I like communicating quickly and trying out strategies. When I lose, I try to figure out what I can improve for the next match.',
      },
    },
    activities: [
      { icon: 'valorant', label: 'Valorant' },
      { icon: 'rockstargames', label: 'Rockstar Games' },
      { icon: 'story', label: 'A Plague Tale: Innocence' },
      { icon: 'checkers', label: { pt: 'Damas', en: 'Checkers' } },
      { icon: 'chess', label: { pt: 'Xadrez', en: 'Chess' } },
      { icon: 'counterstrike', label: 'Counter-Strike (CS)' },
    ],
  },
  {
    id: 'sports',
    content: {
      pt: {
        title: 'Esporte',
        subtitle: 'Treino com constância',
        description: 'O esporte me ajuda a deixar a cabeça mais leve e a manter a disciplina na rotina.',
      },
      en: {
        title: 'Sports',
        subtitle: 'I train consistently',
        description: 'Sports help me clear my head and stay disciplined in my daily routine.',
      },
    },
    activities: [
      { icon: 'soccer', label: { pt: 'Futebol', en: 'Soccer' } },
      { icon: 'volleyball', label: { pt: 'Vôlei', en: 'Volleyball' } },
      { icon: 'gym', label: { pt: 'Academia', en: 'Gym' } },
    ],
  },
];

export const currentStudies: Study[] = [
  {
    id: 'free-cash-flow-yield',
    content: {
      pt: {
        title: 'Análise de dados financeiros',
        goal: 'Estudar o Free Cash Flow Yield de empresas listadas na B3 no meu TCC.',
        practice: 'Organizo dados financeiros com Python e Pandas para comparar os indicadores das empresas.',
      },
      en: {
        title: 'Financial data analysis',
        goal: 'Study free cash flow yield at companies listed on Brazil’s B3 exchange for my undergraduate thesis.',
        practice: 'I organize financial data with Python and Pandas to compare metrics across companies.',
      },
    },
  },
];

export const plannedStudies: Study[] = [
  {
    id: 'ai-automation',
    content: {
      pt: { title: 'IA aplicada e automação', goal: 'Aprofundar o uso de IA em protótipos que automatizem etapas de tarefas reais.' },
      en: { title: 'Applied AI and automation', goal: 'Explore how AI prototypes can automate steps in real workflows.' },
    },
  },
  {
    id: 'python-backend',
    content: {
      pt: { title: 'Backend Python', goal: 'Praticar a construção e os testes de APIs com Python.' },
      en: { title: 'Python backend', goal: 'Practice building and testing APIs with Python.' },
    },
  },
];

// Inclua somente eventos confirmados. Use data local no formato YYYY-MM-DD.
export const upcomingEvents: PortfolioEvent[] = [];

export function getUpcomingEvents(events: PortfolioEvent[], today: string) {
  return events.filter(({ date }) => date >= today).sort((a, b) => a.date.localeCompare(b.date));
}

# Portfólio de Francisco Rafael

O portfólio tem seis capítulos, versões PT/EN, temas claro e escuro, uma vitrine de ferramentas e temporadas configuráveis. O painel mantém o cadastro de projetos, capas e revisão antes da publicação. A sincronização automática com o GitHub permanece pendente.

## Execução local

Use Node.js 24 e npm. Execute `npm install` e `npm run dev`. No PowerShell, use `npm.cmd` se a política impedir a execução de `npm.ps1`. Rode `npm test`, `npm run build`, `npm run typecheck` e `npm run lint` para verificar a aplicação.

## Cadastro e temporadas

Copie `.env.example` para `.env.local` e preencha as variáveis:

| Variável | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Chave pública `publishable` do projeto. Se você usa uma chave legada, preencha `NEXT_PUBLIC_SUPABASE_ANON_KEY` em seu lugar. |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave privilegiada do Supabase, usada exclusivamente no servidor. |
| `ADMIN_GITHUB_USER_ID` | ID numérico da conta GitHub autorizada, não o nome de usuário. |
| `SITE_URL` | Origem exata em que você abre o site, como `http://localhost:3000`. Ajuste se usar outra porta ou hostname. |

Habilite o provedor GitHub no Supabase. Na configuração do aplicativo OAuth no GitHub, use como callback a URL fornecida pelo Supabase para o provedor. Na lista de redirecionamentos autorizados do Supabase, adicione o retorno do portfólio, por exemplo `http://localhost:3000/auth/callback`. Reinicie o Next.js depois de salvar o `.env.local` e abra `/admin`. [Configuração do GitHub no Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-github) · [URLs de redirecionamento](https://supabase.com/docs/guides/auth/redirect-urls)

Aplique as migrations em ordem ao banco de desenvolvimento, começando pela primeira que ainda não foi aplicada. A pasta `supabase/migrations` inclui o esquema de projetos, o bucket privado de imagens e, na terceira migration, as traduções e o calendário. Confirme os fluxos com o Supabase de teste antes de usar o banco de produção.

Em `/admin/temporadas`, use **Visualizar prévia** ao lado de um evento para ver o tema completo a qualquer data. Use **Simular calendário** para conferir elegibilidade e prioridades. **Sair da prévia** abre o portfólio público. O tema público exige que o evento esteja aprovado e habilitado. As datas incluem o último dia inteiro em `America/Sao_Paulo`. Entre eventos elegíveis, vence a maior prioridade. Em caso de empate, vence o início mais recente. O painel pode simular o tema em PT ou EN sem alterar a configuração pública.

Compare a página inicial em [desktop](docs/capturas-temporadas/desktop.png) e [celular](docs/capturas-temporadas/celular.png), e confira o [laboratório de projetos](docs/capturas-temporadas/projetos.png). As capturas usam dados de teste.

Em `/admin`, use **Editar case** para adicionar problema, objetivo, funcionalidades, situação, tecnologias e links a um projeto. As traduções de título, resumo, categoria e capa são cadastradas em **Versão em inglês**. Quando falta uma tradução, a página mantém o texto original e identifica a descrição em português.

A narração está temporariamente desativada. O componente da Web Speech API permanece no código para uma futura reativação. Os ícones das ferramentas são servidos localmente e vêm do projeto [Simple Icons](https://simpleicons.org/).

## Interesses, estudos e agenda

Edite `biography` em [src/lib/portfolio-copy.ts](src/lib/portfolio-copy.ts) para atualizar **Quem sou**. Os cards de **Além do código** ficam em `interests` no [src/lib/portfolio-journey.ts](src/lib/portfolio-journey.ts), com textos em `content.pt` e `content.en` e ícones em `public/interests/`. As marcas de Valorant, Rockstar Games e Counter-Strike vêm do [Simple Icons (CC0)](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md).

No mesmo arquivo da jornada, use `currentStudies` para estudos em andamento, `plannedStudies` para planos e `upcomingEvents` para eventos confirmados. Para cada evento, use uma data no formato `YYYY-MM-DD`, nome, local ou modalidade e, se houver, o link oficial em `officialUrl`.

## Foto de apresentação

O quadro da abertura mostra as iniciais FR enquanto `portraitSrc` estiver em `null`. Para exibir um retrato, salve a foto em `public/perfil.webp` e defina `portraitSrc` como `'/perfil.webp'` em [src/app/portfolio.tsx](src/app/portfolio.tsx). O quadro exibe a foto em formato quadrado.

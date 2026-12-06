-- Schema inicial. Escritas administrativas e políticas de armazenamento serão
-- adicionadas junto ao fluxo autenticado, antes de habilitar o painel.
create extension if not exists pgcrypto;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 140),
  slug text not null unique,
  summary text not null,
  problem text,
  objective text,
  features text,
  project_status text,
  category text,
  technologies text[] not null default '{}',
  github_url text,
  demo_url text,
  image_url text,
  image_alt text,
  featured boolean not null default false,
  display_order integer not null default 0,
  publication_status text not null default 'draft' check (publication_status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;
create policy "Published projects are publicly readable" on public.projects
  for select to anon, authenticated using (publication_status = 'published');

create table public.github_repositories (
  github_id bigint primary key,
  full_name text not null,
  last_snapshot jsonb not null default '{}',
  last_reviewed_fingerprint text,
  last_seen_at timestamptz not null default now()
);
alter table public.github_repositories enable row level security;

create table public.project_suggestions (
  id uuid primary key default gen_random_uuid(),
  github_id bigint not null references public.github_repositories(github_id),
  fingerprint text not null,
  state text not null default 'pending' check (state in ('pending', 'draft', 'approved', 'rejected')),
  evidence jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (github_id, fingerprint)
);
alter table public.project_suggestions enable row level security;

create table public.sync_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null check (status in ('running', 'success', 'failed')),
  error_message text
);
alter table public.sync_runs enable row level security;

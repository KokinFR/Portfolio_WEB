alter table public.projects
  add column title_en text check (char_length(title_en) <= 140),
  add column summary_en text check (char_length(summary_en) <= 1000),
  add column category_en text check (char_length(category_en) <= 100),
  add column image_alt_en text check (char_length(image_alt_en) <= 200);

create table public.seasons (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  name_en text not null default '' check (char_length(name_en) <= 100),
  theme text not null check (theme in ('default', 'christmas', 'new-year', 'halloween', 'carnival', 'technology')),
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  priority integer not null default 0 check (priority between 0 and 1000),
  audience text not null default 'all' check (audience in ('all', 'br')),
  language text not null default 'all' check (language in ('all', 'pt', 'en')),
  approved boolean not null default false,
  enabled boolean not null default false,
  message text not null default '' check (char_length(message) <= 500),
  message_en text not null default '' check (char_length(message_en) <= 500),
  source_url text,
  effects boolean not null default true,
  narration boolean not null default false,
  check (theme <> 'technology' or source_url is not null)
);

alter table public.seasons enable row level security;
revoke all on public.seasons from anon, authenticated;
grant select on public.seasons to anon, authenticated;
grant select, insert, update, delete on public.seasons to service_role;

create policy "Only current, approved seasons are publicly readable"
  on public.seasons for select to anon, authenticated
  using (
    approved and enabled
    and (now() at time zone 'America/Sao_Paulo')::date between starts_on and ends_on
  );

insert into public.seasons (
  name, name_en, theme, starts_on, ends_on, priority, message, message_en
) values (
  'Natal', 'Christmas', 'christmas', '2026-12-18', '2026-12-27', 10,
  'Boas festas! Fique à vontade para explorar minha trajetória.',
  'Happy holidays! Feel free to explore my work and background.'
);

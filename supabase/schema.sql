-- Ejecutar una sola vez en el SQL Editor de tu proyecto Supabase
-- (Project → SQL Editor → New query → pegar y correr).

create extension if not exists pgcrypto;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  sentiment text check (sentiment in ('positive', 'neutral', 'negative')),
  html_content text not null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists reports_published_at_idx
  on public.reports (published_at desc);

alter table public.reports enable row level security;

-- Lectura pública: cualquiera puede ver los reportes publicados.
create policy "Reports are publicly readable"
  on public.reports
  for select
  using (true);

-- No se crean policies de insert/update/delete: esas operaciones solo las
-- puede hacer el servidor usando la service role key (bypassa RLS), que a su
-- vez está protegida por el panel /admin con contraseña. Ningún cliente del
-- navegador tiene permiso de escritura sobre esta tabla.

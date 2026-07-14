-- Ejecutar una sola vez en el SQL Editor de tu proyecto Supabase
-- (Project → SQL Editor → New query → pegar y correr).
--
-- Este archivo es idempotente: usa "if not exists" / "if exists" en todos
-- lados, así que si ya corriste una versión anterior podés volver a pegar el
-- archivo entero y correrlo de nuevo sin romper nada ni duplicar datos.

create extension if not exists pgcrypto;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ── Reportes en PDF (reemplaza el modelo anterior de HTML embebido) ──────
-- subtitle / sector / summary: texto libre para la tarjeta.
-- is_free: si es false, price y currency deben completarse.
-- pdf_path: ruta dentro del bucket de Storage "reports-free" (ej:
--   "2026/07/analisis-yacimientos.pdf"), no la URL completa — la URL se arma
--   en el código a partir del path + la URL pública del bucket.
alter table public.reports add column if not exists subtitle text not null default '';
alter table public.reports add column if not exists summary text not null default '';
alter table public.reports add column if not exists sector text not null default '';
alter table public.reports add column if not exists sentiment text;
alter table public.reports add column if not exists is_free boolean not null default true;
alter table public.reports add column if not exists price numeric(10, 2);
alter table public.reports add column if not exists currency text default 'ARS';
alter table public.reports add column if not exists pdf_path text not null default '';

-- Constraints (se recrean con drop/add para que el archivo sea re-ejecutable).
alter table public.reports drop constraint if exists reports_sentiment_check;
alter table public.reports add constraint reports_sentiment_check
  check (sentiment in ('positive', 'neutral', 'negative') or sentiment is null);

alter table public.reports drop constraint if exists reports_currency_check;
alter table public.reports add constraint reports_currency_check
  check (currency in ('ARS', 'USD') or currency is null);

-- Un análisis pago sin precio cargado no debería poder guardarse.
alter table public.reports drop constraint if exists reports_price_required_if_paid;
alter table public.reports add constraint reports_price_required_if_paid
  check (is_free = true or price is not null);

-- Columna vieja del modelo HTML: ya no se usa (el visor ahora es el PDF).
alter table public.reports drop column if exists html_content;

create index if not exists reports_published_at_idx
  on public.reports (published_at desc);

alter table public.reports enable row level security;

drop policy if exists "Reports are publicly readable" on public.reports;
create policy "Reports are publicly readable"
  on public.reports
  for select
  using (true);

-- No se crean policies de insert/update/delete: esas operaciones solo las
-- puede hacer el servidor usando la service role key (bypassa RLS), que a su
-- vez está protegida por el panel /admin con contraseña. Ningún cliente del
-- navegador tiene permiso de escritura sobre esta tabla.

-- ── Storage: bucket para los PDFs gratuitos ───────────────────────────────
-- Este bloque es un atajo por SQL para no tener que crear el bucket a mano
-- en Storage → New bucket. Si preferís hacerlo desde la UI del dashboard,
-- podés omitir este insert (más abajo te explico el paso equivalente en la
-- interfaz). "public = true" es lo que permite armar una URL directa sin
-- necesidad de firmar nada — correcto para contenido gratuito, NUNCA para
-- los PDFs pagos del futuro (esos van a un bucket separado y privado).
insert into storage.buckets (id, name, public)
values ('reports-free', 'reports-free', true)
on conflict (id) do nothing;

-- ── Storage: bucket para los PDFs pagos (privado desde el día uno) ───────
-- Se crea ya ahora aunque en esta primera etapa todavía no exista una forma
-- de comprar: así, cuando se sume la pasarela de pago, los PDFs pagos que
-- subas hoy ya están correctamente protegidos y no hay que volver a
-- subirlos a otro lado. "public = false": sin política de lectura pública,
-- solo el servidor (service role key) puede leer/generar URLs firmadas.
insert into storage.buckets (id, name, public)
values ('reports-paid', 'reports-paid', false)
on conflict (id) do nothing;

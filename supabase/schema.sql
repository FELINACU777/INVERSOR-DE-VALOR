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
-- Flag manual (no calculado): el admin marca a mano cuál mostrar como
-- "Más vendido" en el home. Solo un reporte a la vez puede tenerlo en true
-- — la exclusividad la garantiza el server action (setBestseller en
-- src/app/admin/actions.ts), no un constraint de base, porque hacerlo acá
-- requeriría un índice parcial más complejo para algo de bajo riesgo.
alter table public.reports add column if not exists is_bestseller boolean not null default false;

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

-- ── Órdenes de compra (pago por transferencia, coordinado por WhatsApp) ──
-- Una orden = una conversación de WhatsApp = una transferencia = un número.
-- Puede incluir más de un análisis a la vez (carrito con varios ítems), por
-- eso el detalle de qué se compró vive aparte en order_items. El status lo
-- cambia únicamente el servidor con la service role key desde /admin —
-- ningún comprador puede marcarse su propia orden como pagada.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Código corto para el mensaje de WhatsApp y para que vos lo busques en
  -- /admin. No es secuencial a propósito (evita que se pueda adivinar/
  -- enumerar el número de otra orden).
  order_number text not null unique
    default ('ORD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  status text not null default 'pendiente',
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

-- Foto del email del comprador al momento de comprar (no un JOIN contra
-- auth.users): así /admin puede listar órdenes sin necesitar la API de
-- administración de Auth para resolver cada email. Es solo para mostrar en
-- pantalla, no reemplaza a user_id como la referencia real de a quién
-- pertenece la orden.
alter table public.orders add column if not exists buyer_email text;
update public.orders o
  set buyer_email = u.email
  from auth.users u
  where o.user_id = u.id and o.buyer_email is null;
alter table public.orders alter column buyer_email set not null;

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pendiente', 'pagada', 'rechazada'));

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_status_idx on public.orders (status);

alter table public.orders enable row level security;

-- El comprador ve y crea sus propias órdenes (necesario para que el
-- checkout funcione con el cliente autenticado normal, sin service role).
-- No hay policy de update ni delete para el rol autenticado: el cambio de
-- status a "pagada"/"rechazada" solo lo puede hacer /admin, que usa la
-- service role key y por lo tanto bypassa RLS por completo.
drop policy if exists "Users can view their own orders" on public.orders;
create policy "Users can view their own orders"
  on public.orders
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own orders" on public.orders;
create policy "Users can create their own orders"
  on public.orders
  for insert
  with check (auth.uid() = user_id);

-- ── Detalle de cada orden: qué análisis incluye y a qué precio ───────────
-- price/currency son una foto del precio al momento de la compra: si
-- después cambiás el precio del reporte en /admin, las órdenes viejas no
-- se alteran.
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  report_id uuid not null references public.reports (id),
  price numeric(10, 2) not null,
  currency text not null,
  created_at timestamptz not null default now()
);

alter table public.order_items drop constraint if exists order_items_currency_check;
alter table public.order_items add constraint order_items_currency_check
  check (currency in ('ARS', 'USD'));

create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_items_report_id_idx on public.order_items (report_id);

alter table public.order_items enable row level security;

-- Mismo criterio que orders: un usuario ve/crea ítems solo de sus propias
-- órdenes (verificado vía join contra orders.user_id), y no puede editarlos
-- ni borrarlos una vez creados.
drop policy if exists "Users can view items of their own orders" on public.order_items;
create policy "Users can view items of their own orders"
  on public.order_items
  for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists "Users can create items on their own orders" on public.order_items;
create policy "Users can create items on their own orders"
  on public.order_items
  for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

-- La policy de arriba solo verifica que la orden sea tuya, no que el precio
-- que mandaste sea el real: nuestro checkout (src/app/carrito/actions.ts)
-- siempre vuelve a leer el precio desde reports antes de insertar, pero eso
-- es una garantía de la aplicación, no de la base. Alguien que le pegue
-- directo a la API de Supabase con su propia sesión podría, sin este
-- trigger, insertar un order_item con un precio inventado más bajo. Este
-- trigger hace la validación también a nivel de base de datos: si el precio
-- o la moneda no coinciden con el reporte real, el insert falla.
create or replace function public.order_items_validate_price()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  real_price numeric(10, 2);
  real_currency text;
begin
  select price, currency into real_price, real_currency
  from public.reports
  where id = new.report_id and is_free = false;

  if real_price is null then
    raise exception 'El reporte % no existe o no es un análisis pago', new.report_id;
  end if;

  if new.price <> real_price or new.currency <> real_currency then
    raise exception 'El precio/moneda del ítem no coincide con el del reporte actual';
  end if;

  return new;
end;
$$;

drop trigger if exists order_items_validate_price_trigger on public.order_items;
create trigger order_items_validate_price_trigger
  before insert on public.order_items
  for each row execute function public.order_items_validate_price();

-- Por default, cualquier función en el schema "public" queda expuesta como
-- endpoint RPC de PostgREST (/rest/v1/rpc/...). Esta función solo tiene
-- sentido disparada por el trigger de arriba, no llamada directo — se lo
-- sacamos a anon/authenticated (no afecta al trigger: el disparo por INSERT
-- no depende de este permiso).
revoke execute on function public.order_items_validate_price() from public, anon, authenticated;

-- ── Perfil del comprador (nombre, teléfono, señales de producto) ─────────
-- El formulario de /registro (SignupForm) manda estos datos como metadata
-- de supabase.auth.signUp({ options: { data: {...} } }): first_name,
-- last_name y phone son obligatorios en el formulario; investor_level y
-- referral_source son opcionales. El trigger de más abajo copia ese
-- metadata acá apenas Supabase crea la fila en auth.users — el formulario
-- nunca escribe directo en profiles.
--
-- Nota: si ya tenías usuarios registrados ANTES de correr este bloque, esta
-- tabla no los completa retroactivamente (el trigger solo dispara con
-- usuarios nuevos). No pasa nada roto, esos usuarios simplemente no van a
-- tener fila en profiles hasta que se les migre a mano si hiciera falta.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null,
  last_name text not null,
  phone text not null,
  investor_level text,
  referral_source text,
  created_at timestamptz not null default now()
);

-- Opt-in de marketing ("quiero recibir reportes semanales y noticias"),
-- separado a propósito de cualquier email transaccional (confirmación de
-- cuenta, aviso de compra aprobada, etc.): esos no necesitan consentimiento
-- extra, pero mandar newsletters/promos sin este check violaría la Ley
-- 25.326 de protección de datos. marketing_consent_at queda como prueba de
-- CUÁNDO se dio ese consentimiento, no solo si — útil si algún día hay que
-- justificarlo.
alter table public.profiles add column if not exists marketing_consent boolean not null default false;
alter table public.profiles add column if not exists marketing_consent_at timestamptz;

alter table public.profiles drop constraint if exists profiles_investor_level_check;
alter table public.profiles add constraint profiles_investor_level_check
  check (investor_level in ('novato', 'intermedio', 'avanzado') or investor_level is null);

alter table public.profiles drop constraint if exists profiles_referral_source_check;
alter table public.profiles add constraint profiles_referral_source_check
  check (
    referral_source in ('redes', 'recomendacion', 'busqueda', 'otro')
    or referral_source is null
  );

alter table public.profiles enable row level security;

-- Cada usuario ve y puede editar (a futuro, desde algún "mi perfil") solo
-- su propia fila. No hay policy de insert para authenticated/anon a
-- propósito: la única forma de crear una fila es el trigger de abajo
-- (SECURITY DEFINER, corre con los permisos de quien definió la función,
-- no con los del usuario) — así nadie puede fabricar un perfil ajeno ni
-- saltarse first_name/last_name/phone pegándole directo a la API.
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- coalesce a '' en vez de dejar pasar NULL: si algún día alguien se
  -- registra por una vía que no manda este metadata (ej. login social que
  -- se sume más adelante), preferimos una fila con campos vacíos a que el
  -- trigger reviente por violar el "not null" y tumbe el signup entero.
  insert into public.profiles (
    id, first_name, last_name, phone, investor_level, referral_source,
    marketing_consent, marketing_consent_at
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    nullif(new.raw_user_meta_data ->> 'investor_level', ''),
    nullif(new.raw_user_meta_data ->> 'referral_source', ''),
    coalesce((new.raw_user_meta_data ->> 'marketing_consent')::boolean, false),
    case
      when coalesce((new.raw_user_meta_data ->> 'marketing_consent')::boolean, false)
        then now()
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ── Reseñas de la plataforma (home: "Lo que dicen los inversores") ───────
-- Reseña general del sitio, no de un informe puntual. author_name es una
-- FOTO del nombre al momento de enviarla (mismo criterio que buyer_email en
-- orders): evita depender de un join contra profiles, que por RLS no es
-- legible públicamente para usuarios anónimos. Un usuario = una reseña
-- (reviews_user_id_unique_idx más abajo).
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null,
  rating smallint not null,
  comment text not null,
  -- Moderación manual: nace en false, /admin la aprueba antes de que se
  -- vea en el home. Evita reseñas falsas o spam en un sitio financiero
  -- donde la credibilidad es todo.
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  published_at timestamptz
);

alter table public.reviews drop constraint if exists reviews_rating_check;
alter table public.reviews add constraint reviews_rating_check
  check (rating between 1 and 5);

create unique index if not exists reviews_user_id_unique_idx on public.reviews (user_id);
create index if not exists reviews_is_published_idx on public.reviews (is_published, created_at desc);

alter table public.reviews enable row level security;

-- Cualquiera (incluso sin sesión) ve las reseñas ya aprobadas.
drop policy if exists "Published reviews are publicly readable" on public.reviews;
create policy "Published reviews are publicly readable"
  on public.reviews
  for select
  using (is_published = true);

-- Un usuario logueado también puede ver la suya propia aunque todavía no
-- esté aprobada (para saber que ya la mandó).
drop policy if exists "Users can view their own review" on public.reviews;
create policy "Users can view their own review"
  on public.reviews
  for select
  using (auth.uid() = user_id);

-- Solo puede crear la suya, y siempre arranca sin publicar: esto es
-- defensa en profundidad además de la validación del server action — evita
-- que alguien con su propia sesión le pegue directo a la API de Supabase
-- e inserte una reseña ya marcada como publicada.
drop policy if exists "Users can create their own review" on public.reviews;
create policy "Users can create their own review"
  on public.reviews
  for insert
  with check (auth.uid() = user_id and is_published = false);

-- Sin policy de update/delete para authenticated: una vez enviada, el
-- usuario no puede editarla ni borrarla (aprobar/rechazar es tarea de
-- /admin, que usa la service role key y bypassa RLS).

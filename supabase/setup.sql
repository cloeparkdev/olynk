-- Olynk: instalación completa de la base de datos.
-- Copia TODO este archivo, pégalo en Supabase > SQL Editor y presiona Run.
-- Solo para proyectos nuevos. Si algo falla, no se guarda nada a medias.
--
-- Generado con "npm run db:setup" a partir de supabase/migrations. No lo edites.

begin;

do $$
begin
  if to_regclass('public.profile') is not null then
    raise exception 'Olynk ya está instalado en este proyecto. Para actualizar, corre solo los archivos nuevos de supabase/migrations.';
  end if;
end;
$$;

-- ===== 20261217000000_init.sql =====

-- Olynk: esquema inicial
--
-- Regla de seguridad: el público (anon) y las sesiones (authenticated) solo
-- pueden LEER el perfil, los links activos y las columnas públicas de los
-- productos activos. Todo lo que escribe (panel, checkout, webhook) pasa por
-- el servidor con la llave de servicio, después de verificar quién llama.

create extension if not exists pgcrypto;

-- Mantiene updated_at al día ------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Perfil: una sola fila por instalación --------------------------------------
create table public.profile (
  id smallint primary key default 1 check (id = 1),
  display_name text not null default 'Mi página'
    check (char_length(display_name) between 1 and 60),
  bio text not null default '' check (char_length(bio) <= 280),
  avatar_url text,
  socials jsonb not null default '[]'::jsonb
    check (jsonb_typeof(socials) = 'array'),
  updated_at timestamptz not null default now()
);

insert into public.profile (id) values (1) on conflict do nothing;

create trigger profile_touch before update on public.profile
  for each row execute function public.touch_updated_at();

-- Links ----------------------------------------------------------------------
create table public.links (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  url text not null check (url ~* '^https?://'),
  position integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index links_active_position_idx on public.links (position) where active;

create trigger links_touch before update on public.links
  for each row execute function public.touch_updated_at();

-- Productos ------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  -- El precio vive aquí. El checkout lo lee de esta tabla, nunca del navegador.
  price_cents integer not null check (price_cents > 0),
  currency text not null default 'mxn' check (currency ~ '^[a-z]{3}$'),
  cover_url text,
  -- Ruta dentro del bucket privado "files". Nunca se expone al público.
  file_path text,
  position integer not null default 0,
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_active_position_idx on public.products (position) where active;

create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- Pedidos --------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete restrict,
  email text not null check (char_length(email) <= 254),
  amount_cents integer not null check (amount_cents > 0),
  currency text not null check (currency ~ '^[a-z]{3}$'),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'refunded')),
  stripe_session_id text unique,
  stripe_payment_intent_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  refunded_at timestamptz
);

create index orders_email_idx on public.orders (lower(email));
create index orders_created_idx on public.orders (created_at desc);

-- Descargas: se guarda el hash del token, nunca el token -----------------------
create table public.downloads (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  uses integer not null default 0 check (uses >= 0),
  max_uses integer not null default 5 check (max_uses > 0),
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create index downloads_order_idx on public.downloads (order_id);

-- Eventos de Stripe ya procesados (idempotencia) -----------------------------
create table public.stripe_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

-- Configuración privada: una sola fila ----------------------------------------
create table public.settings (
  id smallint primary key default 1 check (id = 1),
  stripe_webhook_endpoint_id text,
  -- Se guarda cifrado por la app (AES-GCM con OLYNK_ENCRYPTION_KEY).
  stripe_webhook_secret_encrypted text,
  updated_at timestamptz not null default now()
);

insert into public.settings (id) values (1) on conflict do nothing;

create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

-- RLS ------------------------------------------------------------------------
alter table public.profile enable row level security;
alter table public.links enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.downloads enable row level security;
alter table public.stripe_events enable row level security;
alter table public.settings enable row level security;

-- Lectura pública
create policy "perfil visible" on public.profile
  for select to anon, authenticated using (true);

create policy "links activos visibles" on public.links
  for select to anon, authenticated using (active);

create policy "productos activos visibles" on public.products
  for select to anon, authenticated using (active);

-- Permisos de tabla: solo lectura para el público, y en productos solo las
-- columnas públicas (file_path queda fuera).
revoke all on public.profile, public.links, public.products,
  public.orders, public.downloads, public.stripe_events, public.settings
  from anon, authenticated;

grant select on public.profile, public.links to anon, authenticated;

grant select (id, slug, title, description, price_cents, currency, cover_url,
  position, active)
  on public.products to anon, authenticated;

-- orders, downloads, stripe_events y settings: sin políticas ni permisos.
-- Solo el servidor con la llave de servicio puede tocarlas.

-- El servidor (service_role) necesita permisos explícitos por si el proyecto
-- tiene apagado "dar acceso a la API a las tablas nuevas automáticamente".
grant all on public.profile, public.links, public.products,
  public.orders, public.downloads, public.stripe_events, public.settings
  to service_role;

-- Storage --------------------------------------------------------------------
-- "covers": portadas y avatar, públicas. "files": archivos que se venden,
-- privados; se descargan con links firmados que expiran.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('covers', 'covers', true, 5242880,
    array['image/jpeg', 'image/png', 'image/webp']),
  ('files', 'files', false, 524288000, null)
on conflict (id) do nothing;
-- Sin políticas en storage.objects para estos buckets: solo el servidor sube
-- archivos. Las portadas se leen por su URL pública.

-- ===== 20261218000000_downloads.sql =====

-- Olynk: canje atómico de links de descarga.
-- Corre este archivo en Supabase > SQL Editor después de la migración inicial.

-- Gasta un uso del link y devuelve la ruta privada del archivo, en una sola
-- operación: aunque dos peticiones lleguen a la vez, nunca pasan del máximo.
-- Devuelve vacío si el link no existe, expiró, se revocó, se agotó, el pedido
-- no está pagado o el producto ya no tiene archivo.
create or replace function public.claim_download(p_token_hash text)
returns table (file_path text, title text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_download_id uuid;
begin
  update public.downloads d
     set uses = d.uses + 1
   where d.token_hash = p_token_hash
     and not d.revoked
     and d.expires_at > now()
     and d.uses < d.max_uses
     and exists (
       select 1 from public.orders o
        where o.id = d.order_id and o.status = 'paid'
     )
  returning d.id into v_download_id;

  if v_download_id is null then
    return;
  end if;

  return query
    select p.file_path, p.title
      from public.downloads d
      join public.orders o on o.id = d.order_id
      join public.products p on p.id = o.product_id
     where d.id = v_download_id
       and p.file_path is not null;
end;
$$;

-- Solo el servidor (llave secreta) puede canjear links.
revoke all on function public.claim_download(text) from public, anon, authenticated;
grant execute on function public.claim_download(text) to service_role;

-- ===== 20261219000000_rate_limit.sql =====

-- Olynk: límite de peticiones (por ejemplo, compras por minuto por IP).
-- Corre este archivo en Supabase > SQL Editor después de las anteriores.

-- Un contador por llave y ventana de tiempo. La llave ya llega con la IP
-- cifrada (hash), así que aquí no se guardan IPs.
create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (key, window_start)
);

alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;
grant all on public.rate_limits to service_role;

-- Suma una petición y responde si todavía está dentro del límite.
-- Ventana fija: p_window_seconds = 60 cuenta por minuto de reloj.
create or replace function public.hit_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window timestamptz := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );
  v_count integer;
begin
  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, v_window, 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into v_count;

  -- Limpieza ocasional de ventanas viejas (1 de cada 100 llamadas).
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_count <= p_limit;
end;
$$;

revoke all on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;

-- ===== 20261220000000_profile_cover.sql =====

-- Olynk: portada del perfil (imagen ancha arriba de la página pública).
-- Corre este archivo en Supabase > SQL Editor. Si no lo corres, la página
-- funciona igual, solo sin portada.
alter table public.profile add column if not exists cover_url text;

-- ===== 20261221000000_profile_style.sql =====

-- Olynk: color de acento y tema por defecto de la página pública.
-- Opcional: si no la corres, la página usa el indigo de Olynk y el tema del sistema.
alter table public.profile
  add column if not exists accent text
    check (accent is null or accent ~ '^(#[0-9a-f]{6}|contrast)$'),
  add column if not exists default_theme text not null default 'system'
    check (default_theme in ('system', 'light', 'dark'));

commit;

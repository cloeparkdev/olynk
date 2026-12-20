-- Olynk: color de acento y tema por defecto de la página pública.
-- Opcional: si no la corres, la página usa el indigo de Olynk y el tema del sistema.
alter table public.profile
  add column if not exists accent text
    check (accent is null or accent ~ '^(#[0-9a-f]{6}|contrast)$'),
  add column if not exists default_theme text not null default 'system'
    check (default_theme in ('system', 'light', 'dark'));

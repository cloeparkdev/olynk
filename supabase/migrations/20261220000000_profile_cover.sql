-- Olynk: portada del perfil (imagen ancha arriba de la página pública).
-- Corre este archivo en Supabase > SQL Editor. Si no lo corres, la página
-- funciona igual, solo sin portada.
alter table public.profile add column if not exists cover_url text;

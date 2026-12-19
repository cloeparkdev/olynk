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

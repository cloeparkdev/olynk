// Une supabase/migrations en supabase/setup.sql, el único archivo que se pega
// al instalar. Córrelo después de agregar una migración: npm run db:setup
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const root = new URL("../supabase/", import.meta.url);
const files = readdirSync(new URL("migrations/", root)).filter((name) => name.endsWith(".sql")).sort();

const header = `-- Olynk: instalación completa de la base de datos.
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
`;

const body = files.map((name) => {
  const sql = readFileSync(new URL(`migrations/${name}`, root), "utf8").replace(/\r\n/g, "\n").trim();
  return `\n-- ===== ${name} =====\n\n${sql}\n`;
});

writeFileSync(new URL("setup.sql", root), `${header}${body.join("")}\ncommit;\n`);
console.log(`supabase/setup.sql: ${files.length} migraciones`);

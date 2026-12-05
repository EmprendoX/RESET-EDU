-- 015 — Idioma de cada curso.
-- La academia se ve en español o inglés (botón ES/EN). Cada curso se hace y
-- se publica en un idioma; el catálogo muestra primero los del idioma de la
-- página y cada curso lleva su etiqueta ES o EN.
--
-- Los cursos que ya existen quedan en español. Solo se agrega una columna:
-- las políticas de lectura de `courses` ya la cubren.

alter table public.courses
  add column if not exists language text not null default 'es';

alter table public.courses
  drop constraint if exists courses_language_check;

alter table public.courses
  add constraint courses_language_check check (language in ('es', 'en'));

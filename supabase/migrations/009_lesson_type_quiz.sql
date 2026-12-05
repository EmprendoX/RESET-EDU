-- 009 — Nuevo tipo de lección: examen de opción múltiple.
-- Va solo en su archivo porque Postgres no deja usar un valor nuevo de enum
-- en la misma transacción en que se agrega.

alter type public.file_type add value if not exists 'quiz';

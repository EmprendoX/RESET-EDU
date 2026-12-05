-- 013 — Temario público: la ficha de un curso muestra TODAS sus lecciones
-- publicadas (título, tipo, duración, capítulo), aunque el visitante no tenga
-- acceso. Solo datos de catálogo: nada de texto, archivos, videos ni contexto IA.

create or replace function public.get_course_outline(p_slug text)
returns table (
  id uuid,
  module_id uuid,
  section_id uuid,
  title text,
  file_type text,
  duration_minutes integer,
  order_index integer,
  is_preview boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    l.id,
    l.module_id,
    l.section_id,
    l.title,
    l.file_type::text,
    l.duration_minutes,
    l.order_index,
    l.is_preview
  from public.lessons l
  join public.courses c on c.id = l.course_id
  where c.slug = p_slug
    and c.status = 'published'::public.course_status
    and l.status = 'published'::public.lesson_status
  order by l.order_index;
$$;

revoke execute on function public.get_course_outline(text) from public;
grant execute on function public.get_course_outline(text) to anon, authenticated;

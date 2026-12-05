-- 014 — Funciones internas fuera de la API.
-- En 003 se quitó EXECUTE a anon/authenticated, pero lo seguían heredando de
-- PUBLIC (advisor 0028/0029). Son de uso interno: el trigger de alta de usuario
-- y el conteo de lecciones (los triggers no necesitan EXECUTE del usuario).
--
-- No se tocan is_course_admin / is_course_staff / is_superadmin: las políticas
-- RLS las llaman con el rol del usuario, así que anon/authenticated deben poder
-- ejecutarlas (solo dicen el rol de quien pregunta).

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.refresh_course_lesson_count(uuid) from public, anon, authenticated;
revoke execute on function public.lessons_touch_course_lesson_count() from public, anon, authenticated;

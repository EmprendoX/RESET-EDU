-- 011 — Storage: bucket público `course-covers` para portadas de cursos.
--
-- • Lectura pública por URL (las portadas se ven en el catálogo sin iniciar sesión).
-- • Sin listado público: la única política SELECT es para el staff.
-- • Solo el staff sube, reemplaza o borra. Ruta: {course_id}/{archivo}.
-- • Máximo 5 MB; solo JPG, PNG o WebP.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'course-covers',
  'course-covers',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists course_covers_select_staff on storage.objects;
drop policy if exists course_covers_insert_staff on storage.objects;
drop policy if exists course_covers_update_staff on storage.objects;
drop policy if exists course_covers_delete_staff on storage.objects;

create policy course_covers_select_staff
  on storage.objects for select
  to authenticated
  using (bucket_id = 'course-covers' and public.is_course_staff());

create policy course_covers_insert_staff
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'course-covers' and public.is_course_staff());

create policy course_covers_update_staff
  on storage.objects for update
  to authenticated
  using (bucket_id = 'course-covers' and public.is_course_staff())
  with check (bucket_id = 'course-covers' and public.is_course_staff());

create policy course_covers_delete_staff
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'course-covers' and public.is_course_staff());

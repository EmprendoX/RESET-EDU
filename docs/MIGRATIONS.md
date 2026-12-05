# Migraciones

Cómo instalar: ver [INSTALACION.md](INSTALACION.md) (`npm run db:install`).

> 2026-12-05: el proyecto de Supabase anterior se dejó de usar. La academia se
> instala en un proyecto nuevo, desde cero, con estos archivos. La historia de
> "deriva" del proyecto anterior ya no aplica.

| Archivo | Qué hace |
| --- | --- |
| `001_initial_schema.sql` | Tipos, tablas base, RLS inicial, perfil al registrarse |
| `002_course_lesson_count.sql` | Conteo de lecciones publicadas por curso (catálogo) |
| `003_rls_preview_lesson_assets_and_hardening.sql` | `lesson_assets`, lecciones de muestra visibles, temario público |
| `004_storage_lesson_files_private.sql` | Bucket privado `lesson-files` + lectura por acceso al curso |
| `005_grant_has_course_access_rpc.sql` | Permiso para `has_course_access` |
| `006_admin_superadmin_split.sql` | Roles `course_admin` / `superadmin`, `activity_logs`, RPCs de matrículas |
| `007_revoke_admin_rpcs_anon.sql` | Quita RPCs de admin a visitantes |
| `008_admin_set_user_role.sql` | RPC para cambiar roles (solo superadmin) |
| `009_lesson_type_quiz.sql` | Nuevo tipo de lección `quiz` (va sola por regla de Postgres) |
| `010_lesson_quizzes.sql` | Exámenes: preguntas, intentos, calificación en servidor |
| `011_storage_course_covers.sql` | Bucket público `course-covers` para portadas (sin listado) |
| `012_profiles_hardening.sql` | Primer superadmin desde SQL, correo protegido y sincronizado |
| `013_course_outline_public.sql` | Temario completo visible en la ficha del curso (sin contenido) |
| `014_revoke_internal_functions.sql` | Funciones internas (alta de usuario, conteo de lecciones) fuera de la API |
| `015_course_language.sql` | Idioma de cada curso (`es` / `en`); los existentes quedan en español |

## Exámenes (010) en breve

- `lesson_quizzes` guarda preguntas y respuesta correcta; solo el staff la lee.
- El alumno usa `get_lesson_quiz` (sin respuestas) y `submit_lesson_quiz`
  (califica en el servidor, guarda el intento y completa la lección si aprueba).
- Un alumno no puede marcar a mano como completada una lección de examen.

## Probadas

2026-12-05: instalada 001→014 en el proyecto nuevo de la academia
(`xtjnlucazzlvjywngyfu`), con prueba real de examen que se deshizo al final.

La instalación completa 001→014 se probó desde cero en un Postgres en memoria
con imitaciones mínimas de Supabase (auth, storage, roles), incluyendo los
permisos de exámenes, portadas y perfiles.

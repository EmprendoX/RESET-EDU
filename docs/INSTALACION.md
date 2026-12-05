# Instalar la academia en un proyecto nuevo

Guía para montar RESET EDU (o una academia hecha con esta plantilla) en su
propio proyecto de Supabase y su propio dominio. Usa siempre un proyecto de
Supabase **nuevo y exclusivo** para la academia: no compartas la base con otras apps.

## 1. Crear el proyecto de Supabase

1. En supabase.com crea un proyecto nuevo (por ejemplo `academia-rexsite`).
   Elige la región más cercana a tus alumnos y guarda la contraseña de la base.
2. Plan: el gratuito sirve para probar, pero **se pausa si nadie lo usa unos
   días**. Con alumnos reales usa el plan Pro.

## 2. Instalar la base de datos

Las migraciones están en `supabase/migrations/` (001 → 015) y se aplican **en
orden**. Opciones:

- **Script (recomendado):** copia la URI de Postgres (Project Settings →
  Database → Connection string → URI) y ejecuta:

  ```bash
  SUPABASE_DB_URL='postgresql://…' npm run db:install
  ```

  Aplica solo lo pendiente y lleva registro en `reset_edu_meta.applied_migrations`.
  `npm run db:install -- --dry-run` lista lo pendiente sin aplicar nada.

- **SQL Editor:** abre cada archivo en orden y ejecútalo por separado
  (la 009 debe ir sola, antes de la 010).

Lo que queda instalado: tablas y seguridad (RLS) de cursos, lecciones,
matrículas, progreso, notas, mentor IA y exámenes; buckets de Storage
`lesson-files` (privado) y `course-covers` (público, sin listado).

## 3. Autenticación (Supabase → Authentication)

- **URL configuration → Site URL:** `https://tu-dominio.com`
- **Redirect URLs:** `https://tu-dominio.com/**` (incluye `/reset-password`).
  Para pruebas locales agrega también `http://localhost:5173/**`.
- **Settings:** activa *Leaked password protection*.
- **Email templates:** pega los correos de confirmación y de recuperar
  contraseña en español e inglés de [CORREOS.md](CORREOS.md).
- **SMTP:** con alumnos reales, configura un proveedor de correo (el de
  Supabase solo sirve para pruebas).

## 4. Primer administrador

1. Regístrate en la academia con tu correo.
2. En el SQL Editor de Supabase:

   ```sql
   update public.profiles set role = 'superadmin' where email = 'tu@correo.com';
   ```

Desde ahí, los demás roles se cambian en **Admin → Usuarios**.

## 5. Variables de entorno (Netlify → Site configuration → Environment variables)

| Variable | Valor |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://<ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | anon / publishable key |
| `VITE_USE_SUPABASE_DATA` | `true` |
| `VITE_PUBLIC_APP_URL` | `https://tu-dominio.com` |
| `VITE_ACADEMY_NAME` | Nombre visible de la academia |
| `VITE_ACADEMY_LOGO_URL` | Logo de la portada (URL https) |
| `VITE_ACADEMY_COLOR` | Color principal en hex, p. ej. `#0f766e` |
| `VITE_ACADEMY_DESCRIPTION` | Descripción corta para buscadores |
| `VITE_ACADEMY_HERO_TITLE` / `_SUBTITLE` / `_BODY` | Textos de la portada |
| `VITE_ACADEMY_DESCRIPTION_EN`, `VITE_ACADEMY_HERO_TITLE_EN` / `_SUBTITLE_EN` / `_BODY_EN` | Los mismos textos en inglés (la academia se ve en español o inglés con el botón ES/EN; si faltan, en inglés se usa el texto en español) |
| `VITE_ACADEMY_CONTACT_URL` | Botón «Solicitar acceso» en cursos de pago: `https://wa.me/52…`, `mailto:` o una página |
| `VITE_ACADEMY_CURRENCY` | Moneda de los precios (`MXN` por defecto) |
| `VITE_USE_MENTOR_API` | `true` para el mentor IA |
| `SUPABASE_URL` | igual que `VITE_SUPABASE_URL` (solo servidor) |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key (**solo servidor, nunca en `VITE_*`**) |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | para el mentor (`gpt-4o-mini` por defecto) |

Después de cambiar variables, vuelve a desplegar el sitio.

## 6. Comprobar

- Entrar como admin → crear un curso, una lección publicada y publicar el curso.
- Subir un PDF a una lección y verlo como alumno.
- Crear una lección tipo **Examen**, contestarla como alumno y ver que se
  marca completada al aprobar.
- Recuperar contraseña desde `/forgot-password` y abrir el enlace del correo.

## Reglas para cambios futuros de la base

- No edites una migración que ya se aplicó en producción: crea una nueva con el
  siguiente número (`016_…sql`).
- Antes de aplicar en producción, prueba la instalación completa desde cero.

-- 012 — Perfiles: arranque del primer superadmin, correo protegido y sincronizado.
--
-- 1) Roles: un usuario solo puede cambiar roles si es superadmin. Sin sesión de
--    usuario (SQL editor, service role, migraciones) también se permite, para
--    poder nombrar al primer superadmin:
--      update public.profiles set role = 'superadmin' where email = 'tu@correo.com';
--    `anon` no llega a ninguna fila (RLS), así que no abre nada.
-- 2) Correo: el alumno no puede cambiar `profiles.email` desde la API (evita
--    hacerse pasar por otro correo en el buscador de matrículas).
-- 3) Si el correo cambia en Auth, se copia al perfil.

create or replace function public.profiles_enforce_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.role is distinct from new.role
     and auth.uid() is not null
     and not public.is_superadmin() then
    raise exception 'Solo un superadmin puede cambiar profiles.role'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create or replace function public.profiles_protect_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email
     and auth.uid() is not null
     and not public.is_superadmin() then
    raise exception 'El correo se cambia desde la cuenta, no desde el perfil.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_email on public.profiles;
create trigger profiles_protect_email
before update of email on public.profiles
for each row execute function public.profiles_protect_email();

create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles
       set email = new.email,
           updated_at = now()
     where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
after update of email on auth.users
for each row execute function public.handle_user_email_change();

revoke execute on function public.profiles_enforce_role_change() from public, anon, authenticated;
revoke execute on function public.profiles_protect_email() from public, anon, authenticated;
revoke execute on function public.handle_user_email_change() from public, anon, authenticated;

-- =====================================================================
-- Fase 2: al registrarse un usuario nuevo, se crea su perfil de padre
-- automáticamente, ligado al club. Solo la base de datos lo hace;
-- la app no puede crear perfiles ni cambiar roles.
-- =====================================================================

create or replace function crear_perfil_al_registrarse()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into perfiles (id, club_id, rol, correo, nombres)
  values (
    new.id,
    (select id from clubs where nombre = 'Club Seul Capelo' limit 1),
    'padre',
    new.email,
    coalesce(new.raw_user_meta_data->>'nombres', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.crear_perfil_al_registrarse() from anon, authenticated, public;

create trigger al_registrarse
  after insert on auth.users
  for each row execute function crear_perfil_al_registrarse();

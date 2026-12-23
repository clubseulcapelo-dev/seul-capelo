-- =====================================================================
-- Fase 1, ajuste de seguridad: permisos de funciones.
-- Ya aplicado en Supabase el 23/12/2026. Es seguro volver a ejecutarlo.
-- =====================================================================

-- Las funciones de las reglas solo las usan usuarios conectados.
revoke execute on function public.mi_club() from anon, public;
revoke execute on function public.soy_admin() from anon, public;
revoke execute on function public.puede_ver_deportista(uuid) from anon, public;
grant execute on function public.mi_club() to authenticated;
grant execute on function public.soy_admin() to authenticated;
grant execute on function public.puede_ver_deportista(uuid) to authenticated;

-- Los disparadores no se llaman desde la API.
revoke execute on function public.vincular_creador() from anon, authenticated, public;
revoke execute on function public.proteger_perfil() from anon, authenticated, public;

-- Función de Supabase que no usamos.
revoke execute on function public.rls_auto_enable() from anon, authenticated, public;

-- Ruta de búsqueda fija (evita un aviso de seguridad).
alter function public.proteger_perfil() set search_path = public;

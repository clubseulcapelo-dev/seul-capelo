-- =====================================================================
-- Fase 4: el administrador puede registrar pagos ya confirmados
-- (por ejemplo, el Pack Arranque Seul cargado a mano).
-- Los padres siguen registrando solo pagos "pendiente".
-- =====================================================================

drop policy if exists "admin registra pagos" on pagos;
create policy "admin registra pagos" on pagos for insert to authenticated
  with check (soy_admin() and club_id = mi_club());

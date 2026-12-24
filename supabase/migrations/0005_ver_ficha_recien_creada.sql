-- =====================================================================
-- Fase 2, corrección: el padre que crea una ficha debe poder verla
-- de inmediato. La regla ahora compara directamente con quien la creó,
-- porque la fila recién insertada aún no aparece en las búsquedas internas.
-- Ya aplicado en Supabase el 24/12/2026. Es seguro volver a ejecutarlo.
-- =====================================================================

drop policy if exists "ver deportistas" on deportistas;

create policy "ver deportistas" on deportistas for select to authenticated
  using (creado_por = auth.uid() or puede_ver_deportista(id));

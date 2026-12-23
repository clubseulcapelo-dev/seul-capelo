-- =====================================================================
-- Fase 1, ajuste: permitir borrar una cuenta de usuario sin bloquear.
-- Si se borra un usuario, las filas que él creó o revisó quedan
-- con el campo vacío (null), en lugar de impedir el borrado.
-- Ya aplicado en Supabase el 23/12/2026. Es seguro volver a ejecutarlo.
-- =====================================================================

alter table deportistas drop constraint if exists deportistas_creado_por_fkey;
alter table deportistas add constraint deportistas_creado_por_fkey
  foreign key (creado_por) references auth.users(id) on delete set null;

alter table consentimientos drop constraint if exists consentimientos_aceptado_por_fkey;
alter table consentimientos add constraint consentimientos_aceptado_por_fkey
  foreign key (aceptado_por) references auth.users(id) on delete set null;

alter table pagos drop constraint if exists pagos_revisado_por_fkey;
alter table pagos add constraint pagos_revisado_por_fkey
  foreign key (revisado_por) references auth.users(id) on delete set null;

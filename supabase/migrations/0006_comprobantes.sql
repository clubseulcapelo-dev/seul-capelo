-- =====================================================================
-- Fase 3: almacenamiento privado de comprobantes de pago.
-- Ruta de cada archivo: <deportista_id>/<nombre-del-archivo>
-- Solo ven el comprobante quienes pueden ver ese deportista
-- (su padre o el administrador del club).
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comprobantes', 'comprobantes', false, 8388608, array['image/jpeg', 'image/png', 'application/pdf'])
on conflict (id) do update set
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg', 'image/png', 'application/pdf'];

drop policy if exists "subir comprobantes" on storage.objects;
create policy "subir comprobantes" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'comprobantes'
    and puede_ver_deportista(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "ver comprobantes" on storage.objects;
create policy "ver comprobantes" on storage.objects for select to authenticated
  using (
    bucket_id = 'comprobantes'
    and puede_ver_deportista(((storage.foldername(name))[1])::uuid)
  );

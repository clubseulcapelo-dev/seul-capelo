-- =====================================================================
-- Fase 3, ajuste: foto del deportista.
-- La foto se guarda en un almacenamiento privado, en la carpeta del deportista.
-- Solo la ve quien puede ver al deportista (su padre o el administrador).
-- =====================================================================

alter table deportistas add column if not exists foto text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "subir fotos" on storage.objects;
create policy "subir fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and puede_ver_deportista(((storage.foldername(name))[1])::uuid));

drop policy if exists "ver fotos" on storage.objects;
create policy "ver fotos" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and puede_ver_deportista(((storage.foldername(name))[1])::uuid));

drop policy if exists "borrar fotos" on storage.objects;
create policy "borrar fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and puede_ver_deportista(((storage.foldername(name))[1])::uuid));

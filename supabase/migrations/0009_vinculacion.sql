-- =====================================================================
-- Fase 5, parte 2: vinculación de padres con fichas precargadas (método A).
-- Un padre que registra a un alumno ya cargado por el club envía una
-- solicitud. Solo el administrador la aprueba; al aprobar, la ficha queda
-- a nombre del padre con sus datos, representante, salud y consentimientos.
-- =====================================================================

create table if not exists solicitudes_vinculo (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id),
  deportista_id uuid not null references deportistas(id) on delete cascade,
  solicitante_id uuid not null references auth.users(id) on delete cascade,
  datos jsonb not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'rechazada')),
  creado_en timestamptz not null default now(),
  revisado_por uuid references auth.users(id) on delete set null,
  revisado_en timestamptz,
  nota text
);

alter table solicitudes_vinculo enable row level security;
grant select, insert, update on solicitudes_vinculo to authenticated;

drop policy if exists "padre crea solicitud" on solicitudes_vinculo;
create policy "padre crea solicitud" on solicitudes_vinculo for insert to authenticated
  with check (club_id = mi_club() and solicitante_id = auth.uid() and estado = 'pendiente');

drop policy if exists "ver solicitudes" on solicitudes_vinculo;
create policy "ver solicitudes" on solicitudes_vinculo for select to authenticated
  using (solicitante_id = auth.uid() or (soy_admin() and club_id = mi_club()));

drop policy if exists "admin revisa solicitud" on solicitudes_vinculo;
create policy "admin revisa solicitud" on solicitudes_vinculo for update to authenticated
  using (soy_admin() and club_id = mi_club())
  with check (soy_admin() and club_id = mi_club());

-- Busca una ficha precargada que coincida, sin revelar datos al padre.
-- Coincide por cédula, o por nombre completo (sin importar el orden) y fecha de nacimiento.
-- Si la ficha no tiene fecha de nacimiento, coincide solo por nombre y el administrador revisa.
create or replace function buscar_precargado(p_nombres text, p_apellidos text, p_fecha date, p_cedula text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select d.id
  from deportistas d
  where d.creado_por is null
    and d.club_id = mi_club()
    and not exists (select 1 from vinculos v where v.deportista_id = d.id)
    and (
      (coalesce(p_cedula, '') <> '' and d.cedula = p_cedula)
      or (
        (
          select string_agg(w, ' ' order by w)
          from regexp_split_to_table(upper(d.apellidos || ' ' || d.nombres), '\s+') w
          where w <> ''
        ) = (
          select string_agg(w, ' ' order by w)
          from regexp_split_to_table(upper(p_apellidos || ' ' || p_nombres), '\s+') w
          where w <> ''
        )
        and (d.fecha_nacimiento is null or p_fecha is null or d.fecha_nacimiento = p_fecha)
      )
    )
  limit 1;
$$;

-- Aprueba una solicitud: el administrador confirma que es el mismo alumno.
create or replace function aprobar_vinculo(p_solicitud uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  s solicitudes_vinculo;
  j jsonb;
  cons jsonb;
begin
  if not soy_admin() then
    raise exception 'Solo el administrador puede aprobar solicitudes';
  end if;

  select * into s from solicitudes_vinculo where id = p_solicitud for update;
  if not found or s.club_id <> mi_club() then
    raise exception 'Solicitud no encontrada';
  end if;
  if s.estado <> 'pendiente' then
    raise exception 'La solicitud ya fue revisada';
  end if;

  j := s.datos;

  update deportistas set
    creado_por = s.solicitante_id,
    nombres = coalesce(nullif(j #>> '{deportista,nombres}', ''), nombres),
    apellidos = coalesce(nullif(j #>> '{deportista,apellidos}', ''), apellidos),
    cedula = nullif(j #>> '{deportista,cedula}', ''),
    fecha_nacimiento = coalesce((j #>> '{deportista,fecha_nacimiento}')::date, fecha_nacimiento),
    sexo = nullif(j #>> '{deportista,sexo}', ''),
    fecha_ingreso = coalesce((j #>> '{deportista,fecha_ingreso}')::date, fecha_ingreso),
    cinturon = coalesce(nullif(j #>> '{deportista,cinturon}', ''), cinturon),
    fecha_ultimo_ascenso = (j #>> '{deportista,fecha_ultimo_ascenso}')::date,
    club_anterior = nullif(j #>> '{deportista,club_anterior}', '')
  where id = s.deportista_id;

  insert into representantes (club_id, deportista_id, nombre_padre, celular_padre, nombre_madre, celular_madre,
                              correo, representante_legal, contacto_emergencia)
  select s.club_id, s.deportista_id,
         j #>> '{representante,nombre_padre}', j #>> '{representante,celular_padre}',
         j #>> '{representante,nombre_madre}', j #>> '{representante,celular_madre}',
         j #>> '{representante,correo}', j #>> '{representante,representante_legal}',
         j #>> '{representante,contacto_emergencia}'
  on conflict (deportista_id) do update set
    nombre_padre = excluded.nombre_padre, celular_padre = excluded.celular_padre,
    nombre_madre = excluded.nombre_madre, celular_madre = excluded.celular_madre,
    correo = excluded.correo, representante_legal = excluded.representante_legal,
    contacto_emergencia = excluded.contacto_emergencia;

  insert into salud (club_id, deportista_id, condiciones_medicas, alergias, lesiones)
  values (s.club_id, s.deportista_id,
          j #>> '{salud,condiciones_medicas}', j #>> '{salud,alergias}', j #>> '{salud,lesiones}')
  on conflict (deportista_id) do update set
    condiciones_medicas = excluded.condiciones_medicas,
    alergias = excluded.alergias, lesiones = excluded.lesiones;

  -- Consentimientos: quedan a nombre de quien los aceptó (el padre), con la fecha de su solicitud.
  for cons in select * from jsonb_array_elements(coalesce(j->'consentimientos', '[]'::jsonb)) loop
    insert into consentimientos (club_id, deportista_id, tipo, version_texto, aceptado, fecha, aceptado_por)
    values (s.club_id, s.deportista_id, cons->>'tipo', cons->>'version_texto',
            (cons->>'aceptado')::boolean, s.creado_en, s.solicitante_id);
  end loop;

  insert into vinculos (perfil_id, deportista_id, club_id)
  select s.solicitante_id, s.deportista_id, s.club_id
  where not exists (
    select 1 from vinculos v where v.perfil_id = s.solicitante_id and v.deportista_id = s.deportista_id
  );

  update solicitudes_vinculo set
    estado = 'aprobada', revisado_por = auth.uid(), revisado_en = now()
  where id = s.id;
end;
$$;

revoke execute on function buscar_precargado(text, text, date, text) from public, anon;
revoke execute on function aprobar_vinculo(uuid) from public, anon;
grant execute on function buscar_precargado(text, text, date, text) to authenticated;
grant execute on function aprobar_vinculo(uuid) to authenticated;

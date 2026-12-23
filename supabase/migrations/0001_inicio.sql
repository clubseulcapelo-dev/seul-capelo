-- =====================================================================
-- Club Seul Capelo - Fase 1: tablas y seguridad por filas (RLS)
-- Ejecutar completo en Supabase > SQL Editor > New query > Run.
-- Todas las tablas llevan club_id (futuro multiclub).
-- =====================================================================

-- ---------- TABLAS ----------

create table clubs (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  creado_en timestamptz not null default now()
);

-- Un perfil por cada usuario de la app (padre o administrador).
create table perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  club_id uuid not null references clubs(id),
  rol text not null check (rol in ('padre', 'admin')),
  nombres text,
  correo text,
  creado_en timestamptz not null default now()
);

create table deportistas (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id),
  creado_por uuid references auth.users(id),
  nombres text not null,
  apellidos text not null,
  cedula text,
  fecha_nacimiento date,
  sexo text check (sexo in ('M', 'F')),
  fecha_ingreso date,
  cinturon text not null default 'blanco',
  fecha_ultimo_ascenso date,
  club_anterior text,
  dia_pago integer check (dia_pago between 1 and 31),
  mensualidad numeric(8, 2) not null default 50 check (mensualidad >= 0),
  estado text not null default 'activo' check (estado in ('activo', 'lesionado', 'retirado')),
  creado_en timestamptz not null default now()
);

-- Peso y estatura (opcionales, con fecha)
create table deportista_medidas (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id),
  deportista_id uuid not null references deportistas(id) on delete cascade,
  fecha date not null,
  peso numeric(5, 2),
  estatura numeric(5, 2)
);

create table representantes (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id),
  deportista_id uuid not null unique references deportistas(id) on delete cascade,
  nombre_padre text,
  celular_padre text,
  nombre_madre text,
  celular_madre text,
  correo text,
  representante_legal text check (representante_legal in ('padre', 'madre', 'otro')),
  contacto_emergencia text
);

create table salud (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id),
  deportista_id uuid not null unique references deportistas(id) on delete cascade,
  condiciones_medicas text,
  alergias text,
  lesiones text
);

create table consentimientos (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id),
  deportista_id uuid not null references deportistas(id) on delete cascade,
  tipo text not null check (tipo in ('datos', 'fotos_videos')),
  version_texto text not null,
  aceptado boolean not null,
  fecha timestamptz not null default now(),
  aceptado_por uuid references auth.users(id)
);

create table pagos (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id),
  deportista_id uuid not null references deportistas(id) on delete cascade,
  concepto text not null check (concepto in ('inscripcion', 'mensualidad', 'semestre', 'pack', 'uniforme', 'competencia', 'ascenso')),
  periodo text,
  valor numeric(8, 2) not null check (valor >= 0),
  fecha date not null default current_date,
  comprobante text,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'confirmado', 'rechazado')),
  revisado_por uuid references auth.users(id),
  nota text,
  creado_en timestamptz not null default now()
);

-- Qué padres/madres están ligados a qué deportista (un padre puede tener varios hijos)
create table vinculos (
  perfil_id uuid not null references perfiles(id) on delete cascade,
  deportista_id uuid not null references deportistas(id) on delete cascade,
  club_id uuid not null references clubs(id),
  primary key (perfil_id, deportista_id)
);

create index on deportistas (club_id);
create index on pagos (deportista_id);
create index on vinculos (deportista_id);

-- ---------- FUNCIONES AUXILIARES ----------
-- "security definer" permite que las reglas consulten perfiles sin bloquearse a sí mismas.

create or replace function mi_club()
returns uuid language sql stable security definer set search_path = public as $$
  select club_id from perfiles where id = auth.uid();
$$;

create or replace function soy_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from perfiles where id = auth.uid() and rol = 'admin');
$$;

-- Verdadero si el usuario actual es admin del club, o es padre ligado a ese deportista.
create or replace function puede_ver_deportista(d uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from deportistas x
    where x.id = d
      and x.club_id = mi_club()
      and (
        soy_admin()
        or x.creado_por = auth.uid()
        or exists (select 1 from vinculos v where v.deportista_id = x.id and v.perfil_id = auth.uid())
      )
  );
$$;

-- Al crear un deportista, el padre que lo crea queda ligado automáticamente.
create or replace function vincular_creador()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.creado_por is not null then
    insert into vinculos (perfil_id, deportista_id, club_id)
    values (new.creado_por, new.id, new.club_id)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger deportista_vincular
  after insert on deportistas
  for each row execute function vincular_creador();

-- Nadie puede cambiar su propio rol ni su club desde la app.
create or replace function proteger_perfil()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and (
       new.rol is distinct from old.rol
    or new.club_id is distinct from old.club_id
    or new.id <> old.id
  ) then
    raise exception 'No puedes cambiar tu rol ni tu club';
  end if;
  return new;
end;
$$;

create trigger perfil_protegido
  before update on perfiles
  for each row execute function proteger_perfil();

-- ---------- ACTIVAR SEGURIDAD POR FILAS ----------

alter table clubs enable row level security;
alter table perfiles enable row level security;
alter table deportistas enable row level security;
alter table deportista_medidas enable row level security;
alter table representantes enable row level security;
alter table salud enable row level security;
alter table consentimientos enable row level security;
alter table pagos enable row level security;
alter table vinculos enable row level security;

-- ---------- PERMISOS DE API (solo usuarios conectados) ----------
-- Como no marcamos "Grant API access automatically", damos acceso explícito.

grant select, insert, update, delete on clubs, perfiles, deportistas, deportista_medidas,
  representantes, salud, consentimientos, pagos, vinculos to authenticated;

-- ---------- REGLAS: CLUBS Y PERFILES ----------

create policy "ver mi club" on clubs for select to authenticated
  using (id = mi_club());

create policy "ver perfiles" on perfiles for select to authenticated
  using (id = auth.uid() or (soy_admin() and club_id = mi_club()));

create policy "editar mi perfil" on perfiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- ---------- REGLAS: DEPORTISTAS ----------

create policy "ver deportistas" on deportistas for select to authenticated
  using (puede_ver_deportista(id));

create policy "crear deportistas" on deportistas for insert to authenticated
  with check (club_id = mi_club() and creado_por = auth.uid());

create policy "editar deportistas" on deportistas for update to authenticated
  using (puede_ver_deportista(id)) with check (club_id = mi_club());

create policy "borrar deportistas" on deportistas for delete to authenticated
  using (soy_admin() and club_id = mi_club());

-- ---------- REGLAS: DATOS DEL DEPORTISTA (medidas, representante, salud) ----------

create policy "ver medidas" on deportista_medidas for select to authenticated
  using (puede_ver_deportista(deportista_id));
create policy "crear medidas" on deportista_medidas for insert to authenticated
  with check (club_id = mi_club() and puede_ver_deportista(deportista_id));
create policy "editar medidas" on deportista_medidas for update to authenticated
  using (puede_ver_deportista(deportista_id)) with check (club_id = mi_club() and puede_ver_deportista(deportista_id));
create policy "borrar medidas" on deportista_medidas for delete to authenticated
  using (soy_admin() and club_id = mi_club());

create policy "ver representantes" on representantes for select to authenticated
  using (puede_ver_deportista(deportista_id));
create policy "crear representantes" on representantes for insert to authenticated
  with check (club_id = mi_club() and puede_ver_deportista(deportista_id));
create policy "editar representantes" on representantes for update to authenticated
  using (puede_ver_deportista(deportista_id)) with check (club_id = mi_club() and puede_ver_deportista(deportista_id));
create policy "borrar representantes" on representantes for delete to authenticated
  using (soy_admin() and club_id = mi_club());

create policy "ver salud" on salud for select to authenticated
  using (puede_ver_deportista(deportista_id));
create policy "crear salud" on salud for insert to authenticated
  with check (club_id = mi_club() and puede_ver_deportista(deportista_id));
create policy "editar salud" on salud for update to authenticated
  using (puede_ver_deportista(deportista_id)) with check (club_id = mi_club() and puede_ver_deportista(deportista_id));
create policy "borrar salud" on salud for delete to authenticated
  using (soy_admin() and club_id = mi_club());

-- ---------- REGLAS: CONSENTIMIENTOS (padres solo agregan; no se editan ni borran) ----------

create policy "ver consentimientos" on consentimientos for select to authenticated
  using (puede_ver_deportista(deportista_id));
create policy "crear consentimientos" on consentimientos for insert to authenticated
  with check (club_id = mi_club() and puede_ver_deportista(deportista_id) and aceptado_por = auth.uid());
create policy "borrar consentimientos" on consentimientos for delete to authenticated
  using (soy_admin() and club_id = mi_club());

-- ---------- REGLAS: PAGOS ----------
-- El padre registra pagos como "pendiente". Solo el admin los confirma o rechaza.

create policy "ver pagos" on pagos for select to authenticated
  using (puede_ver_deportista(deportista_id));

create policy "registrar pagos" on pagos for insert to authenticated
  with check (
    club_id = mi_club()
    and puede_ver_deportista(deportista_id)
    and estado = 'pendiente'
    and revisado_por is null
  );

create policy "padre edita su pago pendiente" on pagos for update to authenticated
  using (puede_ver_deportista(deportista_id) and estado = 'pendiente')
  with check (
    puede_ver_deportista(deportista_id)
    and estado = 'pendiente'
    and revisado_por is null
  );

create policy "admin revisa pagos" on pagos for update to authenticated
  using (soy_admin() and club_id = mi_club())
  with check (soy_admin() and club_id = mi_club());

create policy "admin borra pagos" on pagos for delete to authenticated
  using (soy_admin() and club_id = mi_club());

-- ---------- REGLAS: VINCULOS ----------

create policy "ver vinculos" on vinculos for select to authenticated
  using (perfil_id = auth.uid() or (soy_admin() and club_id = mi_club()));

create policy "admin crea vinculos" on vinculos for insert to authenticated
  with check (soy_admin() and club_id = mi_club());

create policy "admin borra vinculos" on vinculos for delete to authenticated
  using (soy_admin() and club_id = mi_club());

-- ---------- DATOS INICIALES ----------

insert into clubs (nombre) values ('Club Seul Capelo');

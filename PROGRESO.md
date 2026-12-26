# Progreso: Club Seul Capelo

## Fase 5: Importación y publicación (en curso)

### Parte 1: importación de alumnos (25/12/2026)
- [x] Importados 13 alumnos activos, lesionados o retirados desde el Excel de asistencia 2026 (los datos personales están en la base de datos del club, no en este archivo).
- [x] Histórico de noviembre y diciembre 2026 como pagos confirmados, con nota "histórico". Algunos pagos quedan sin registrar y se confirmarán con los padres.
- [x] Un alumno queda sin fecha de nacimiento: la completan los padres al registrarse.
- Supuestos a revisar: cinturón "blanco" para todos (el Excel no lo trae); cédula vacía (el Excel no la trae).
- Un descuento del arriendo del local no se registra como pago.
- Fechas de pago de noviembre y diciembre aproximadas (fin de mes).
- [x] Día de pago por defecto: día 5 (cobro del 1 al 5 de cada mes), para fichas nuevas y alumnos importados.

### Piloto publicado (26/12/2026)
- [x] Publicada en Vercel (plan Hobby, gratuito): `https://seul-capelo.vercel.app`.
- [x] Variables de entorno cargadas en Vercel. Supabase: Site URL y Redirect URL configuradas.
- [x] Ingreso verificado desde celular con cuenta de padre de prueba.
- [x] Regla cambiada por decisión del dueño: los padres pueden subir datos reales de sus hijos si lo eligen.
- Riesgos aceptados: Supabase Free (sin copias automáticas, pausa tras una semana sin actividad) y Vercel Hobby (uso no comercial). Pasar a Pro antes de cobrar formalmente.
- Guía: `docs/publicar-piloto.md`.

### Parte 2: vinculación de padres (probada: solicitud aprobada 26/12/2026)
- [x] Tabla de solicitudes con reglas de seguridad (`0009_vinculacion.sql`).
- [x] Al crear una ficha, si coincide con un alumno ya cargado por el club (por cédula, o por nombre y fecha de nacimiento), se envía una solicitud en lugar de crear otra ficha. El padre no ve datos del alumno precargado.
- [x] Panel del administrador: solicitudes pendientes, con los datos del padre frente a la ficha del club. Aprobar o rechazar (rechazo con motivo).
- [x] Al aprobar, la ficha queda a nombre del padre, con su representante, salud, consentimientos y vínculo. Se probó con una transacción revertida.
- Pendiente: la foto del alumno no viaja con la solicitud; el padre la sube después de aprobada.

## Fase 4: Panel del administrador y avisos (cerrada el 25/12/2026)

### Hecho
- [x] Permiso para que el administrador registre pagos confirmados (`0008_admin_pagos.sql`).
- [x] Panel `/admin`: deportistas agrupados en atrasados, por vencer, al día y sin cobro (lesionado o retirado).
- [x] Revisar pagos: confirmar o rechazar (rechazo con nota obligatoria), con enlace al comprobante.
- [x] Total confirmado por mes y total del año.
- [x] Ficha de cobro por deportista: mensualidad, día de pago y estado (activo, lesionado, retirado).
- [x] Registro manual de pagos confirmados (para el Pack Arranque Seul, efectivo, etc.).
- [x] Avisos dentro de la app desde 5 días antes del vencimiento hasta ponerse al día.

### Pendiente
- [x] Cuenta del club (clubseulcapelo@gmail.com) con rol de administrador (25/12/2026).
- [x] Prueba del panel del administrador con un pago real (25/12/2026).
- [x] Corregido: aviso de `Date.now()` en las páginas con fecha de hoy, y aviso de hidratación por extensiones del navegador.

## Fase 3: Pagos y comprobantes (cerrada el 24/12/2026)

### Hecho
- [x] Almacenamiento privado `comprobantes` (foto o PDF, máximo 8 MB), con reglas: solo lo ve quien puede ver al deportista (`0006_comprobantes.sql`).
- [x] Pantalla de pagos por deportista: saldo de la mensualidad del mes, vencimiento y historial.
- [x] Registrar pago con comprobante: queda "pendiente". Pagos parciales permitidos.
- [x] Ver comprobante con enlace temporal (5 minutos).

- [x] Foto del deportista en la ficha (nueva y al editar) y en Mis deportistas (`0007_fotos_deportistas.sql`).
- [x] Pago en revisión se muestra aparte del saldo.
- [x] Corregido: al editar la ficha ya no se vuelve a pedir la aceptación del consentimiento.

### Pendiente
- [x] Prueba con un padre real: registrar pago, pago parcial, ver comprobante (24/12/2026).
- [ ] Confirmación del administrador: se hace en la Fase 4 (panel del administrador).
- [ ] Carga manual de la promoción "Pack Arranque Seul" (Fase 4).

## Fase 2: Acceso y ficha (cerrada el 24/12/2026)

### Hecho
- [x] Perfil de padre creado automáticamente al registrarse (`0004_perfil_al_registrarse.sql`).
- [x] Pantallas: registro, ingreso, salida, panel "Mis deportistas", ficha nueva, edición y confirmación.
- [x] Varios hijos por padre (cada ficha queda ligada a quien la creó).
- [x] Grupo por edad y horarios calculados con hora de Ecuador (`src/lib/grupos.ts`).
- [x] Consentimiento de datos obligatorio y de fotos opcional, con versión del texto (`src/lib/textos.ts`).
- [x] Enlace del grupo: solo aparece después de enviar la ficha (variable `CLUB_ENLACE_GRUPO`).
- [x] Compila sin errores y las páginas responden. Sin sesión, el panel no muestra datos.

### Pendiente
- [x] Configurado en Supabase: Site URL `http://localhost:3000` y redirect `http://localhost:3000/**` (23/12/2026, lo hizo el dueño).
- [x] Prueba de punta a punta (24/12/2026): padre registra, confirma correo, agrega dos hijos; un segundo padre entra y no ve ningún hijo ajeno.
- [x] Corregido: el padre que crea una ficha ahora puede verla de inmediato (`0005_ver_ficha_recien_creada.sql`).
- [x] Textos legales de consentimiento (versión `2026-12-v1`) revisados y aprobados por el abogado del club (24/12/2026).
- [x] Enlace del grupo de WhatsApp configurado en `CLUB_ENLACE_GRUPO` (archivo `.env.local`, no se sube a GitHub). Para producción hay que cargarlo también en Vercel.

## Fase 1: Proyecto, base de datos y seguridad

### Hecho
- [x] Repositorio Git local (rama `main`).
- [x] App base Next.js (TypeScript, Tailwind, App Router) que compila.
- [x] Página de bienvenida con logo y colores del club.
- [x] `.env*` ignorado por Git (las claves no se suben).

- [x] Repositorio en GitHub (`clubseulcapelo-dev/seul-capelo`, privado) con el código subido.
- [x] Proyecto Supabase `seul-capelo` (región Americas, plan Free).
- [x] Clave pública guardada en `.env.local` (no se sube a GitHub).
- [x] Tablas creadas con `club_id`: clubs, perfiles, deportistas, deportista_medidas, representantes, salud, consentimientos, pagos, vinculos. Archivo: `supabase/migrations/0001_inicio.sql`.
- [x] Seguridad por filas (RLS) activa en las 9 tablas.
- [x] Permisos de API: anónimos sin acceso; funciones internas revocadas de `anon`.
- [x] Prueba: padre 1 crea un deportista y lo ve; padre 2 no ve nada del padre 1 ni puede registrarle un pago.
- [x] Prueba: un padre registra pago como "pendiente" y no puede confirmarlo.
- [x] Prueba del administrador (23/12/2026): la cuenta admin se creó, su perfil tiene rol admin, ve los pagos del club y confirmó el pago de prueba (pendiente → confirmado).
- [ ] Activar "Leaked password protection" en Supabase (Authentication → Sign In / Providers → Password). Solo disponible en plan Pro: activarla junto con el paso a Pro, antes de datos reales. Decisión del dueño: seguir en Free por ahora.
- [x] Documentar copias de seguridad y cómo exportar/eliminar datos de una familia: `docs/copias-y-datos.md`.
- [x] Corregido: borrar una cuenta de usuario ya no se bloquea por filas que creó (`0003_borrado_cuentas.sql`).
- [ ] Probar el borrado de una cuenta de prueba (se intentó, pero la herramienta pidió confirmación y expiró; pendiente).
- [ ] Pasar a plan Pro de Supabase antes de datos reales (copias automáticas).
- [x] Datos de prueba borrados (deportista "PRUEBA", su pago y sus vínculos). Quedan las 3 cuentas de prueba y el club.
- [ ] Borrar `cuentas-prueba-PRIVADO.txt` después de guardar las contraseñas en el gestor.

### Decisiones tomadas
- Plan de Claude Code: Pro.
- Correo de las cuentas: clubseulcapelo@gmail.com.
- Administrador: solo el dueño por ahora.
- Un solo sistema para todos los clubes, separado por `club_id`.
- Nombre de la app: pendiente (Dojang Seul u otro).

### Notas
- El logo se copió a `public/logo-seul.png`. El archivo original `LOGO SEUL FONDO TRANSPARENTE (1).png` queda en la raíz.
- `CLAUDE.md` menciona `LOGO_SEUL_FONDO_BLANCO.jpg`, que no está en la carpeta. Se usó el PNG transparente.
- Sin datos reales hasta pasar las pruebas de acceso.
- Hecho (25/12/2026): se borraron en Supabase Storage los archivos de un registro de prueba eliminado (buckets `comprobantes` y `fotos`). Verificado: no quedan archivos. Los borrados de archivos deben hacerse desde el panel de Storage, no por SQL.

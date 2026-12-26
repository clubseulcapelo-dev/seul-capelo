# Publicar el piloto (datos de prueba)

Objetivo: que los padres prueben la app desde su celular con datos ficticios, sin tocar los datos reales del club.

## Regla principal
La base de datos del piloto debe ser **separada** de la base real. La base actual tiene alumnos reales importados del Excel, así que **no** se usa para el piloto.

## Costos y límites (verificado 26/12/2026)
- Vercel plan Hobby: gratis, solo para uso personal y no comercial. Para un club, lo correcto es Pro cuando haya uso real.
- Supabase plan Free: gratis. Permite 2 proyectos activos. Se pausa tras una semana sin actividad y no tiene copias automáticas. Sirve solo para datos de prueba.

## Pasos (los hace el dueño)
1. **Crear un segundo proyecto en Supabase** para el piloto (plan Free).
   - Nombre sugerido: `seul-capelo-piloto`. Región: la misma que el proyecto actual (us-west-2).
   - Guardar la contraseña de la base en el gestor de contraseñas.
2. **Aplicar las migraciones** al proyecto piloto (las pido yo, en orden 0001 a 0009).
3. **Crear la cuenta de administrador del piloto** y el club de prueba (lo hago yo con el dueño presente).
4. **Crear cuenta en Vercel** (plan Hobby para empezar) y conectarla con el repositorio de GitHub `clubseulcapelo-dev/seul-capelo`.
5. **Cargar las variables de entorno en Vercel** (Settings → Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL`: la dirección del proyecto piloto.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: la clave pública del proyecto piloto.
   - `NEXT_PUBLIC_SITE_URL`: la dirección que Vercel asigne (por ejemplo `https://seul-capelo.vercel.app`).
   - `CLUB_ENLACE_GRUPO`: el enlace del grupo de WhatsApp del club.
6. **Desplegar** (Deploy). Vercel da una dirección pública.
7. **Autorizar la dirección en Supabase**: Authentication → URL Configuration → Site URL y Redirect URLs, con la dirección de Vercel.
8. **Probar** con una cuenta de padre de prueba desde el celular.

## Antes de usar datos reales
- Pasar a Supabase Pro (copias automáticas, sin pausa).
- Pasar a Vercel Pro si hay uso comercial.
- Activar protección de contraseñas filtradas (solo en Pro).
- Completar las pruebas de acceso de la fase 5.

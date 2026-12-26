# Publicar el piloto (datos de prueba)

Objetivo: que los padres reales prueben la app desde su celular, y que puedan subir los datos reales de sus hijos si así lo eligen (decisión del dueño, 26/12/2026).

## Base de datos del piloto
El piloto usa el mismo proyecto de Supabase que ya existe (plan Free), para no pagar nada. Ese proyecto ya tiene alumnos reales importados del Excel, así que los padres pueden verlos en su cuenta solo si son sus hijos (la seguridad por filas lo impide para cualquier otra familia).

Riesgo aceptado por el dueño: el plan Free no tiene copias automáticas y se pausa tras una semana sin actividad. Mientras el piloto esté en uso, la base no debería pausarse. Copias manuales: ver `docs/copias-y-datos.md`.

## Costos y límites (verificado 26/12/2026)
- Vercel plan Hobby: gratis, solo para uso personal y no comercial. Para un club, lo correcto es Pro cuando haya uso real.
- Supabase plan Free: gratis. Permite 2 proyectos activos. Se pausa tras una semana sin actividad y no tiene copias automáticas. Sirve solo para datos de prueba.

## Pasos (los hace el dueño)
1. **Base de datos:** ya está lista (proyecto `seul-capelo`, plan Free). No hay que crear nada.
2. **Migraciones:** ya están aplicadas (0001 a 0009).
3. **Cuenta de administrador:** ya existe (`clubseulcapelo@gmail.com`).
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

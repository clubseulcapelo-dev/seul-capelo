# Progreso: Club Seul Capelo

## Fase 1: Proyecto, base de datos y seguridad

### Hecho
- [x] Repositorio Git local (rama `main`).
- [x] App base Next.js (TypeScript, Tailwind, App Router) que compila.
- [x] Página de bienvenida con logo y colores del club.
- [x] `.env*` ignorado por Git (las claves no se suben).

### Pendiente (necesita tu cuenta)
- [ ] Crear repositorio en GitHub y subir el código.
- [ ] Crear proyecto en Supabase (plan gratis por ahora).
- [ ] Guardar claves de Supabase en `.env.local` (lo hacemos juntos).
- [ ] Crear tablas: club, deportista, representante, salud, consentimientos, pago (todas con `club_id`).
- [ ] Activar seguridad por filas (RLS) en cada tabla.
- [ ] Probar acceso con dos padres de prueba y un administrador de prueba.
- [ ] Documentar copias de seguridad y cómo exportar/eliminar datos de una familia.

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

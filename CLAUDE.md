# App Club Seul Capelo (taekwondo): versión 1

## Contexto
Club en Ecuador con pocos alumnos y expectativa de crecer. El dueño NO sabe programar: explica en español y en lenguaje sencillo, da los pasos manuales uno por uno y pide confirmación antes de cualquier cosa que cueste dinero o borre datos.

## Objetivo
App web instalable en el celular (PWA), en español, moneda USD, zona horaria America/Guayaquil. Meta: piloto el 1 de enero de 2027.

## Alcance v1 (no construir nada más)
1. Registro e inicio de sesión de padres/deportistas adultos (correo).
2. Ficha del deportista. Un padre puede tener varios hijos.
3. Registro de pagos con captura del comprobante.
4. Panel del administrador: deportistas, aprobar o rechazar pagos, ver al día / por vencer / atrasados, total confirmado por mes.
5. Aviso dentro de la app desde 5 días antes del vencimiento hasta ponerse al día.

Fuera de v1: WhatsApp/Telegram automáticos, cobro con tarjeta, egresos, planificación deportiva, calendario, competencias, tiendas de apps, federación.

## Roles
- **Padre/deportista:** ve y edita solo sus fichas y pagos.
- **Administrador:** ve y gestiona todo su club.
- (Futuro: entrenador principal y monitor. El monitor no verá pagos.)

## Datos
Todas las tablas llevan `club_id` (futuro multiclub). Nombre, logo, colores y tarifas del club son configurables.

- **Deportista:** nombres, cédula, fecha de nacimiento, sexo, fecha de ingreso, cinturón, fecha último ascenso, club anterior, peso y estatura (opcionales, con fecha), día de pago, activo.
- **Representante:** nombres y celular de padre y madre, correo, quién es representante legal, contacto de emergencia.
- **Salud:** condiciones médicas, alergias, lesiones.
- **Consentimientos:** uso de datos (obligatorio) y fotos/videos (opcional), con fecha, versión del texto y quién aceptó.
- **Pago:** deportista, concepto, periodo, valor, fecha, comprobante, estado (pendiente, confirmado, rechazado), quién revisó, nota.
- **Enlace de grupo del club:** se muestra solo después de enviar la ficha.

## Reglas
- Grupos por edad (calculado): 1 = 4 a 6 (lun, mié, vie 16:15-17:00); 2 = 7 a 11 (lun-vie 17:00-18:00); 3 = 12+ (lun-vie 18:00-19:00).
- Si no ha entrenado antes: cinturón blanco, sin fecha de ascenso.
- Tarifas: inscripción $20 (una vez), mensualidad $50, uniforme $40-50.
- Promoción "Pack Arranque Seul": $150, 90 días, inscripción gratis, uniforme incluido, clase de prueba y primer examen de ascenso en marzo. Inscripciones hasta el 23/12/2026. Cargar manualmente a quienes la tomaron.
- Conceptos: inscripción, mensualidad, semestre, pack, uniforme, competencia, ascenso.
- Vencimiento: según el día de pago de cada deportista (por defecto, el de ingreso; editable). Si el mes no tiene ese día, el último.
- Solo un pago **confirmado** pone al deportista al día.

## Seguridad (obligatorio: hay datos de menores)
- Seguridad por filas en la base de datos: nadie ve datos de otra familia ni de otro club.
- Comprobantes en almacenamiento privado, con enlaces temporales.
- Claves fuera del código. Copias de seguridad y forma de exportar y eliminar datos.
- Los padres pueden subir datos reales de sus hijos desde el piloto, si así lo eligen (decisión del dueño, 26/12/2026). Antes de eso, las pruebas de acceso deben estar pasadas.

## Tecnología sugerida
Next.js + Supabase (base de datos, acceso, archivos) + Vercel. Antes de empezar, verifica costos y condiciones de cada plan para uso comercial y propón alternativas si conviene.

## Fases (una por sesión; detenerse al final de cada una)
1. Proyecto, base de datos y seguridad.
2. Acceso y ficha.
3. Pagos y comprobantes.
4. Panel del administrador y avisos.
5. Importar los alumnos actuales desde Excel (CSV), pruebas y publicación.

## Terminado significa
- Un padre registra dos hijos y un pago desde su celular.
- El administrador lo confirma y el estado cambia a "al día".
- Un segundo padre de prueba no puede ver nada del primero.

## Forma de trabajar
Planifica antes de escribir código. Cambios pequeños, probados y guardados en git. Mantén en `PROGRESO.md` lo hecho y lo pendiente. Respuestas breves.

## Identidad visual
Logo: `LOGO_SEUL_FONDO_BLANCO.jpg` (en esta carpeta). Rojo #E20612 (principal), azul #084E96, amarillo #FFD109 (solo acentos), negro y blanco. Fondo claro. El logo y los colores son configurables por club.

## Importación desde el Excel actual (fase 5)
- Hoja `FLUJO EFEC 2026`, encabezados en la fila 10: STATUS, APELLIDOS Y NOMBRES, FECHA NACIMIENTO, EDAD y un valor por mes.
- Importar por defecto solo ACTIVO; listar para revisión las filas sin estado o sin fecha de nacimiento. La edad se calcula, no se importa.
- Columnas F-K (ene-jun) y R-W (jul-dic) visibles; L-Q ocultas: preguntar al dueño qué son antes de importarlas.
- En las celdas de mes hay números y textos (Paso, RETIRADO, RETIRADA, LESIONADO, FALTO TM) y algún negativo: no convertirlos en pagos sin confirmar su significado.

## Ajustes a las reglas de pago
- Cada deportista tiene un valor de mensualidad propio (por defecto $50) para becas o descuentos.
- Se admiten pagos parciales y muestra el saldo pendiente.
- Estados del deportista: activo, lesionado (sin cobro, a decisión del administrador), retirado.

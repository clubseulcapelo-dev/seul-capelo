# Copias de seguridad, exportar y borrar datos

Documento para el dueño del club. Explica cómo guardar copias de la base de datos,
cómo sacar los datos de una familia y cómo borrarlos.

> Regla general: antes de borrar cualquier dato, haz primero una exportación.
> El borrado no se puede deshacer.

---

## 1. Copias de seguridad

### Automáticas (Supabase)
- El plan **Free** (el actual) **no tiene copias automáticas diarias**.
- Antes de cargar datos reales (piloto del 1 de enero de 2027) hay que pasar al plan **Pro** (unos US$25/mes).
  Las copias diarias automáticas de Supabase vienen con el plan Pro. Confírmalo en
  https://supabase.com/pricing antes de pagar.

### Copia manual (cualquier plan)
Recomendado: una copia cada mes, y una antes de cualquier cambio grande.

1. En Supabase, abre **SQL Editor → New query**.
2. Pega esta consulta y haz clic en **Run**. Te devuelve todas las tablas en un solo bloque:

```sql
select json_build_object(
  'clubs', (select json_agg(t) from clubs t),
  'perfiles', (select json_agg(t) from perfiles t),
  'deportistas', (select json_agg(t) from deportistas t),
  'deportista_medidas', (select json_agg(t) from deportista_medidas t),
  'representantes', (select json_agg(t) from representantes t),
  'salud', (select json_agg(t) from salud t),
  'consentimientos', (select json_agg(t) from consentimientos t),
  'pagos', (select json_agg(t) from pagos t),
  'vinculos', (select json_agg(t) from vinculos t)
) as respaldo;
```

3. Copia el resultado, pégalo en un archivo de texto y guárdalo con la fecha, por ejemplo
   `respaldo-2027-01-31.json`. Guárdalo en un lugar cifrado (disco externo cifrado o
   gestor de archivos seguro), **nunca** en el chat ni en GitHub.

Las copias contienen datos de menores. Trátalas como información privada.

---

## 2. Exportar los datos de una familia

Úsalo cuando un padre pida una copia de los datos de sus hijos (derecho de acceso).

1. En **SQL Editor**, reemplaza `ID_DEL_DEPORTISTA` por el identificador del deportista
   (lo encuentras en **Table Editor → deportistas**).
2. Ejecuta:

```sql
select json_build_object(
  'deportista', (select to_json(d) from deportistas d where d.id = 'ID_DEL_DEPORTISTA'),
  'medidas', (select json_agg(m) from deportista_medidas m where m.deportista_id = 'ID_DEL_DEPORTISTA'),
  'representante', (select to_json(r) from representantes r where r.deportista_id = 'ID_DEL_DEPORTISTA'),
  'salud', (select to_json(s) from salud s where s.deportista_id = 'ID_DEL_DEPORTISTA'),
  'consentimientos', (select json_agg(c) from consentimientos c where c.deportista_id = 'ID_DEL_DEPORTISTA'),
  'pagos', (select json_agg(p) from pagos p where p.deportista_id = 'ID_DEL_DEPORTISTA')
) as datos_familia;
```

3. Entrega el resultado al padre en un archivo, por un medio seguro.

---

## 3. Borrar los datos de un deportista

Borrar un deportista elimina también sus medidas, representante, salud, consentimientos,
pagos y vínculos. Es automático por la configuración de la base.

**Antes: exportar (sección 2).**

```sql
delete from deportistas where id = 'ID_DEL_DEPORTISTA';
```

Pide confirmación al dueño antes de ejecutarlo. No se puede deshacer.

---

## 4. Borrar la cuenta de un padre

Úsalo cuando un padre quiera eliminar su cuenta.

1. Revisa primero si tiene hijos ligados a otro padre. Si los tiene, **no** borres sus
   deportistas; solo su cuenta.
2. Borra la cuenta en **Authentication → Users**, con el botón de borrar del usuario.
   Eso elimina su perfil y sus vínculos. Los pagos y fichas que creó quedan en el club
   (no se pierden), pero sin el dato de quién los creó.

Si se pide borrar **todo** lo de una familia: primero exporta, luego borra los
deportistas (sección 3) y por último la cuenta del padre.

---

## 5. Registro de decisiones

- Cada borrado o exportación debe quedar anotado en un papel o archivo: fecha, quién lo pidió,
  qué se borró.
- Pendiente de decidir: cuánto tiempo guardar las copias antiguas y cuándo borrarlas.

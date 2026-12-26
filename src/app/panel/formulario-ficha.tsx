import { TEXTO_CONSENTIMIENTO_DATOS, TEXTO_CONSENTIMIENTO_FOTOS } from "@/lib/textos";
import { CINTURON_INICIAL, CINTURONES } from "@/lib/cinturones";

type Valores = Record<string, string | null | undefined>;

const CLASE_CAMPO = "rounded-md border border-zinc-300 px-3 py-2 font-normal text-zinc-900";

// Formulario de ficha del deportista. Sirve para crear (sin valores) y para editar (con valores).
export function FormularioFicha({
  accion,
  valores = {},
  editar = false,
  error,
  fotoUrl = null,
}: {
  accion: (formData: FormData) => Promise<void>;
  valores?: Valores;
  editar?: boolean;
  error?: string;
  fotoUrl?: string | null;
}) {
  const v = (campo: string) => valores[campo] ?? "";
  const entrenoAntes = !!valores.cinturon && valores.cinturon !== CINTURON_INICIAL;
  // Si el deportista tiene un cinturón guardado que ya no está en la lista, se muestra igual para no perderlo.
  const opcionesCinturon =
    valores.cinturon && !CINTURONES.includes(valores.cinturon) ? [valores.cinturon, ...CINTURONES] : CINTURONES;

  return (
    <form action={accion} className="flex flex-col gap-6">
      {error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-[#E20612]">
          {error}
        </p>
      )}

      <fieldset className="flex flex-col gap-4">
        <legend className="text-lg font-semibold text-[#084E96]">Datos del deportista</legend>
        <div className="flex items-center gap-4 rounded-md bg-zinc-50 p-3">
          {fotoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fotoUrl} alt="Foto actual del deportista" className="h-20 w-20 rounded-full object-cover" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-zinc-200 text-xs text-zinc-500">Sin foto</div>
          )}
          <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
            Foto del deportista (JPG, PNG o WebP, máximo 5 MB)
            <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" className={CLASE_CAMPO} />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Nombres *
            <input name="nombres" required defaultValue={v("nombres")} className={CLASE_CAMPO} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Apellidos *
            <input name="apellidos" required defaultValue={v("apellidos")} className={CLASE_CAMPO} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Cédula
            <input name="cedula" defaultValue={v("cedula")} className={CLASE_CAMPO} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Fecha de nacimiento *
            <input name="fecha_nacimiento" type="date" required defaultValue={v("fecha_nacimiento")} className={CLASE_CAMPO} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Sexo *
            <select name="sexo" required defaultValue={v("sexo")} className={CLASE_CAMPO}>
              <option value="">Elige</option>
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Fecha de ingreso al club
            <input name="fecha_ingreso" type="date" defaultValue={v("fecha_ingreso")} className={CLASE_CAMPO} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Día de pago (1 a 31; por defecto, el día de ingreso)
            <input name="dia_pago" type="number" min={1} max={31} defaultValue={v("dia_pago")} className={CLASE_CAMPO} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Mensualidad en USD (por defecto 50)
            <input name="mensualidad" type="number" min={0} step="0.01" defaultValue={v("mensualidad") || "50"} className={CLASE_CAMPO} />
          </label>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium">
          <input name="ha_entrenado" type="checkbox" defaultChecked={entrenoAntes} />
          Ya ha entrenado taekwondo antes
        </label>
        <p className="-mt-2 text-xs text-zinc-500">
          Si no ha entrenado antes, empieza con cinturón blanco y sin fecha de ascenso.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Cinturón (si ha entrenado)
            <select name="cinturon" defaultValue={valores.cinturon || CINTURON_INICIAL} className={CLASE_CAMPO}>
              {opcionesCinturon.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Fecha del último ascenso
            <input name="fecha_ultimo_ascenso" type="date" defaultValue={v("fecha_ultimo_ascenso")} className={CLASE_CAMPO} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Club anterior
            <input name="club_anterior" defaultValue={v("club_anterior")} className={CLASE_CAMPO} />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Peso en kg (opcional)
            <input name="peso" inputMode="decimal" className={CLASE_CAMPO} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Estatura en cm (opcional)
            <input name="estatura" inputMode="decimal" className={CLASE_CAMPO} />
          </label>
        </div>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="text-lg font-semibold text-[#084E96]">Representantes</legend>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Nombre del padre
          <input name="nombre_padre" defaultValue={v("nombre_padre")} className={CLASE_CAMPO} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Celular del padre
          <input name="celular_padre" type="tel" defaultValue={v("celular_padre")} className={CLASE_CAMPO} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Nombre de la madre
          <input name="nombre_madre" defaultValue={v("nombre_madre")} className={CLASE_CAMPO} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Celular de la madre
          <input name="celular_madre" type="tel" defaultValue={v("celular_madre")} className={CLASE_CAMPO} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Correo
          <input name="correo" type="email" defaultValue={v("correo")} className={CLASE_CAMPO} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Representante legal
          <select name="representante_legal" defaultValue={v("representante_legal")} className={CLASE_CAMPO}>
            <option value="">Elige</option>
            <option value="padre">Padre</option>
            <option value="madre">Madre</option>
            <option value="otro">Otro</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
          Contacto de emergencia (nombre y celular)
          <input name="contacto_emergencia" defaultValue={v("contacto_emergencia")} className={CLASE_CAMPO} />
        </label>
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="text-lg font-semibold text-[#084E96]">Salud</legend>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Condiciones médicas
          <textarea name="condiciones_medicas" rows={2} defaultValue={v("condiciones_medicas")} className={CLASE_CAMPO} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Alergias
          <textarea name="alergias" rows={2} defaultValue={v("alergias")} className={CLASE_CAMPO} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Lesiones actuales o anteriores
          <textarea name="lesiones" rows={2} defaultValue={v("lesiones")} className={CLASE_CAMPO} />
        </label>
      </fieldset>

      {!editar && (
        <fieldset className="flex flex-col gap-3 rounded-md bg-zinc-50 p-4">
          <legend className="text-lg font-semibold text-[#084E96]">Autorizaciones</legend>
          <label className="flex items-start gap-2 text-sm">
            <input name="consentimiento_datos" type="checkbox" required className="mt-1" />
            <span>
              <strong>Obligatorio.</strong> {TEXTO_CONSENTIMIENTO_DATOS}
            </span>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input name="consentimiento_fotos" type="checkbox" className="mt-1" />
            <span>{TEXTO_CONSENTIMIENTO_FOTOS}</span>
          </label>
        </fieldset>
      )}

      <button type="submit" className="rounded-md bg-[#E20612] px-4 py-3 font-semibold text-white hover:opacity-90">
        {editar ? "Guardar cambios" : "Enviar ficha"}
      </button>
    </form>
  );
}

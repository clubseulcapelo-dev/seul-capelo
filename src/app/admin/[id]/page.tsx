export const instant = false;
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { sesionActual } from "@/lib/sesion";
import { hoyEnEcuador } from "@/lib/grupos";
import { CONCEPTOS, estadoCobro, nombreConcepto } from "@/lib/pagos";
import { actualizarCobro, decidirPago, registrarPagoAdmin } from "@/app/admin/acciones";

const ETIQUETA_COBRO = { al_dia: "Al día", por_vencer: "Por vencer", atrasado: "Atrasado", no_cobra: "Sin cobro" };
const CLASE_CAMPO = "rounded-md border border-zinc-300 px-3 py-2 font-normal text-zinc-900";

export default async function PaginaAdminDeportista({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { id } = await params;
  await connection();
  const { ok, error } = await searchParams;
  const { supabase, perfil } = await sesionActual();
  if (perfil.rol !== "admin") redirect("/panel");

  const { data: d } = await supabase
    .from("deportistas")
    .select("id, nombres, apellidos, mensualidad, dia_pago, estado")
    .eq("id", id)
    .maybeSingle();
  if (!d) notFound();

  const { data: pagos } = await supabase
    .from("pagos")
    .select("id, concepto, periodo, valor, fecha, comprobante, estado, nota")
    .eq("deportista_id", id)
    .order("fecha", { ascending: false });

  const hoy = hoyEnEcuador();
  const periodo = hoy.slice(0, 7);
  const todos = pagos ?? [];
  const pagadoMes = todos
    .filter((p) => p.concepto === "mensualidad" && p.periodo === periodo && p.estado === "confirmado")
    .reduce((s, p) => s + Number(p.valor), 0);
  const cobro = estadoCobro({
    hoy,
    diaPago: d.dia_pago ?? 1,
    mensualidad: Number(d.mensualidad),
    pagadoConfirmado: pagadoMes,
    estadoDeportista: d.estado,
  });

  const conEnlace = await Promise.all(
    todos.map(async (p) => {
      if (!p.comprobante) return { ...p, enlace: null as string | null };
      const { data: f } = await supabase.storage.from("comprobantes").createSignedUrl(p.comprobante, 300);
      return { ...p, enlace: f?.signedUrl ?? null };
    })
  );

  const ruta = `/admin/${id}`;
  const guardarCobro = actualizarCobro.bind(null, id);
  const registrar = registrarPagoAdmin.bind(null, id);

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-8">
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <Link href="/admin" className="text-sm text-[#084E96] underline">← Panel del administrador</Link>
        <h1 className="text-2xl font-semibold text-[#084E96]">{d.nombres} {d.apellidos}</h1>

        {ok && <p className="rounded-md bg-[#FFD109]/20 p-3 text-sm text-zinc-800">{ok}</p>}
        {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-[#E20612]">{error}</p>}

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Estado de cobro: {ETIQUETA_COBRO[cobro.estado]}</h2>
          <p className="text-sm text-zinc-700">Mes {periodo}: vence el {cobro.vence}. Saldo pendiente: US$ {cobro.saldo.toFixed(2)}.</p>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Datos de cobro</h2>
          <form action={guardarCobro} className="mt-3 grid gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-sm font-medium">
              Mensualidad (USD)
              <input name="mensualidad" inputMode="decimal" defaultValue={Number(d.mensualidad).toFixed(2)} className={CLASE_CAMPO} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Día de pago (1-31)
              <input name="dia_pago" type="number" min={1} max={31} defaultValue={d.dia_pago ?? 1} className={CLASE_CAMPO} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Estado
              <select name="estado" defaultValue={d.estado} className={CLASE_CAMPO}>
                <option value="activo">Activo</option>
                <option value="lesionado">Lesionado (sin cobro)</option>
                <option value="retirado">Retirado</option>
              </select>
            </label>
            <button type="submit" className="rounded-md bg-[#084E96] px-4 py-2 font-semibold text-white sm:col-span-3">Guardar datos de cobro</button>
          </form>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Registrar pago confirmado</h2>
          <p className="mt-1 text-xs text-zinc-500">Úsalo para pagos recibidos en efectivo o para cargar el Pack Arranque Seul.</p>
          <form action={registrar} className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-medium">
              Concepto
              <select name="concepto" defaultValue="mensualidad" className={CLASE_CAMPO}>
                {CONCEPTOS.map((c) => <option key={c.valor} value={c.valor}>{c.nombre}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Mes (AAAA-MM, si aplica)
              <input name="periodo" placeholder={periodo} className={CLASE_CAMPO} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Valor en USD
              <input name="valor" inputMode="decimal" required className={CLASE_CAMPO} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Fecha
              <input name="fecha" type="date" required defaultValue={hoy} className={CLASE_CAMPO} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
              Nota (opcional)
              <input name="nota" className={CLASE_CAMPO} />
            </label>
            <button type="submit" className="rounded-md bg-[#E20612] px-4 py-2 font-semibold text-white sm:col-span-2">Registrar y confirmar</button>
          </form>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-semibold text-zinc-900">Pagos</h2>
          {conEnlace.length === 0 && <p className="text-sm text-zinc-600">Aún no hay pagos.</p>}
          <ul className="flex flex-col gap-3">
            {conEnlace.map((p) => (
              <li key={p.id} className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="font-medium text-zinc-900">{nombreConcepto(p.concepto)} {p.periodo ? `· ${p.periodo}` : ""}</p>
                <p className="text-sm text-zinc-700">US$ {Number(p.valor).toFixed(2)} · {p.fecha} · {p.estado}</p>
                {p.nota && <p className="text-sm text-zinc-600">Nota: {p.nota}</p>}
                {p.enlace && (
                  <a href={p.enlace} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-[#084E96] underline">Ver comprobante</a>
                )}
                {p.estado === "pendiente" && (
                  <form action={decidirPago} className="mt-3 flex flex-col gap-2">
                    <input type="hidden" name="pago_id" value={p.id} />
                    <input type="hidden" name="volver" value={ruta} />
                    <input name="nota" placeholder="Nota (obligatoria si rechazas)" className={CLASE_CAMPO} />
                    <div className="flex gap-2">
                      <button name="decision" value="confirmado" className="rounded-md bg-green-700 px-4 py-2 text-sm font-semibold text-white">Confirmar</button>
                      <button name="decision" value="rechazado" className="rounded-md bg-[#E20612] px-4 py-2 text-sm font-semibold text-white">Rechazar</button>
                    </div>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

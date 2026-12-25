export const instant = false;
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { sesionActual } from "@/lib/sesion";
import { hoyEnEcuador } from "@/lib/grupos";
import { estadoCobro, nombreConcepto } from "@/lib/pagos";
import { aprobarVinculo, decidirPago, rechazarVinculo } from "@/app/admin/acciones";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const CLASE_CAMPO = "rounded-md border border-zinc-300 px-3 py-2 font-normal text-zinc-900";

export default async function PaginaAdmin({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await connection();
  const { ok, error } = await searchParams;
  const { supabase, perfil } = await sesionActual();
  if (perfil.rol !== "admin") redirect("/panel");

  const hoy = hoyEnEcuador();
  const periodo = hoy.slice(0, 7);
  const anio = hoy.slice(0, 4);

  const { data: deportistas } = await supabase
    .from("deportistas")
    .select("id, nombres, apellidos, mensualidad, dia_pago, estado")
    .order("nombres");

  const { data: pagos } = await supabase
    .from("pagos")
    .select("id, deportista_id, concepto, periodo, valor, fecha, comprobante, estado, nota")
    .order("fecha", { ascending: false });

  const todos = pagos ?? [];
  const nombre = new Map((deportistas ?? []).map((d) => [d.id, `${d.nombres} ${d.apellidos}`]));

  const { data: solicitudes } = await supabase
    .from("solicitudes_vinculo")
    .select("id, deportista_id, datos, creado_en")
    .eq("estado", "pendiente")
    .order("creado_en", { ascending: true });

  // Pagado y confirmado de la mensualidad de este mes, por deportista.
  const pagadoMes = new Map<string, number>();
  for (const p of todos) {
    if (p.concepto === "mensualidad" && p.periodo === periodo && p.estado === "confirmado") {
      pagadoMes.set(p.deportista_id, (pagadoMes.get(p.deportista_id) ?? 0) + Number(p.valor));
    }
  }

  type Fila = { id: string; nombre: string; vence: string; saldo: number };
  const grupos: Record<"atrasado" | "por_vencer" | "al_dia" | "no_cobra", Fila[]> = {
    atrasado: [],
    por_vencer: [],
    al_dia: [],
    no_cobra: [],
  };
  for (const d of deportistas ?? []) {
    const c = estadoCobro({
      hoy,
      diaPago: d.dia_pago ?? 1,
      mensualidad: Number(d.mensualidad),
      pagadoConfirmado: pagadoMes.get(d.id) ?? 0,
      estadoDeportista: d.estado,
    });
    grupos[c.estado].push({ id: d.id, nombre: `${d.nombres} ${d.apellidos}`, vence: c.vence, saldo: c.saldo });
  }

  // Total confirmado por mes del año en curso (según la fecha del pago).
  const totalMes = Array.from({ length: 12 }, () => 0);
  for (const p of todos) {
    if (p.estado === "confirmado" && p.fecha.startsWith(anio)) {
      totalMes[Number(p.fecha.slice(5, 7)) - 1] += Number(p.valor);
    }
  }
  const totalAnio = totalMes.reduce((a, b) => a + b, 0);

  const pendientes = todos.filter((p) => p.estado === "pendiente");
  const pendientesConEnlace = await Promise.all(
    pendientes.map(async (p) => {
      if (!p.comprobante) return { ...p, enlace: null as string | null };
      const { data: f } = await supabase.storage.from("comprobantes").createSignedUrl(p.comprobante, 300);
      return { ...p, enlace: f?.signedUrl ?? null };
    })
  );

  const seccion = (titulo: string, lista: Fila[], color: string) => (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className={`font-semibold ${color}`}>
        {titulo} ({lista.length})
      </h2>
      {lista.length === 0 && <p className="mt-2 text-sm text-zinc-500">Nadie en esta lista.</p>}
      <ul className="mt-2 flex flex-col gap-2">
        {lista.map((d) => (
          <li key={d.id} className="flex items-center justify-between text-sm">
            <span>
              <Link href={`/admin/${d.id}`} className="font-medium text-[#084E96] underline">{d.nombre}</Link>
              {d.saldo > 0 && <span className="text-zinc-600"> · saldo US$ {d.saldo.toFixed(2)}</span>}
            </span>
            <span className="text-zinc-600">vence {d.vence}</span>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-8">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-[#084E96]">Panel del administrador</h1>
          <Link href="/panel" className="text-sm text-zinc-600 underline">Mi panel de padre</Link>
        </header>

        {ok && <p className="rounded-md bg-[#FFD109]/20 p-3 text-sm text-zinc-800">{ok}</p>}
        {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-[#E20612]">{error}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          {seccion("Atrasados", grupos.atrasado, "text-[#E20612]")}
          {seccion("Por vencer", grupos.por_vencer, "text-[#084E96]")}
          {seccion("Al día", grupos.al_dia, "text-green-700")}
          {seccion("Sin cobro (lesionados o retirados)", grupos.no_cobra, "text-zinc-600")}
        </div>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Solicitudes de vinculación ({(solicitudes ?? []).length})</h2>
          {(solicitudes ?? []).length === 0 && <p className="mt-2 text-sm text-zinc-500">No hay solicitudes pendientes.</p>}
          <ul className="mt-3 flex flex-col gap-4">
            {(solicitudes ?? []).map((s) => {
              const j = s.datos as {
                deportista: Record<string, string | null>;
                representante: Record<string, string | null>;
              };
              return (
                <li key={s.id} className="rounded-xl border border-zinc-200 p-4 text-sm">
                  <p className="font-medium text-zinc-900">Ficha del club: {nombre.get(s.deportista_id)}</p>
                  <p className="text-zinc-700">
                    El padre escribió: {j.deportista.nombres} {j.deportista.apellidos} · Nacimiento: {j.deportista.fecha_nacimiento ?? "sin dato"} · Cédula: {j.deportista.cedula ?? "sin dato"}
                  </p>
                  <p className="text-zinc-700">
                    Padre: {j.representante.nombre_padre ?? "-"} · Celular: {j.representante.celular_padre ?? "-"} · Correo: {j.representante.correo ?? "-"}
                  </p>
                  <form action={aprobarVinculo} className="mt-3">
                    <input type="hidden" name="solicitud_id" value={s.id} />
                    <button type="submit" className="rounded-md bg-green-700 px-4 py-2 font-semibold text-white">Aprobar vinculación</button>
                  </form>
                  <form action={rechazarVinculo} className="mt-2 flex gap-2">
                    <input type="hidden" name="solicitud_id" value={s.id} />
                    <input name="nota" placeholder="Motivo (obligatorio si rechazas)" className={CLASE_CAMPO} />
                    <button type="submit" className="rounded-md bg-[#E20612] px-4 py-2 font-semibold text-white">Rechazar</button>
                  </form>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Pagos por revisar ({pendientesConEnlace.length})</h2>
          {pendientesConEnlace.length === 0 && <p className="mt-2 text-sm text-zinc-500">No hay pagos pendientes.</p>}
          <ul className="mt-3 flex flex-col gap-4">
            {pendientesConEnlace.map((p) => (
              <li key={p.id} className="rounded-xl border border-zinc-200 p-4">
                <p className="font-medium text-zinc-900">
                  <Link href={`/admin/${p.deportista_id}`} className="underline">{nombre.get(p.deportista_id)}</Link>
                </p>
                <p className="text-sm text-zinc-700">
                  {nombreConcepto(p.concepto)} {p.periodo ? `· ${p.periodo}` : ""} · US$ {Number(p.valor).toFixed(2)} · {p.fecha}
                </p>
                {p.enlace && (
                  <a href={p.enlace} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-[#084E96] underline">
                    Ver comprobante
                  </a>
                )}
                <form action={decidirPago} className="mt-3 flex flex-col gap-2">
                  <input type="hidden" name="pago_id" value={p.id} />
                  <input type="hidden" name="volver" value="/admin" />
                  <input name="nota" placeholder="Nota (obligatoria si rechazas)" className={CLASE_CAMPO} />
                  <div className="flex gap-2">
                    <button name="decision" value="confirmado" className="rounded-md bg-green-700 px-4 py-2 text-sm font-semibold text-white">Confirmar</button>
                    <button name="decision" value="rechazado" className="rounded-md bg-[#E20612] px-4 py-2 text-sm font-semibold text-white">Rechazar</button>
                  </div>
                </form>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Total confirmado por mes ({anio})</h2>
          <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            {MESES.map((m, i) => (
              <li key={m} className="flex justify-between">
                <span className="capitalize">{m}</span>
                <span>US$ {totalMes[i].toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 font-semibold text-zinc-900">Total del año: US$ {totalAnio.toFixed(2)}</p>
        </section>
      </main>
    </div>
  );
}

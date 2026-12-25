export const instant = false;
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { sesionActual } from "@/lib/sesion";
import { hoyEnEcuador, diaDeVencimiento } from "@/lib/grupos";
import { CONCEPTOS, nombreConcepto, periodoActual, saldoMensualidad } from "@/lib/pagos";
import { registrarPago } from "@/app/panel/[id]/pagos/acciones";

const ETIQUETA_ESTADO: Record<string, string> = {
  pendiente: "Pendiente de revisión",
  confirmado: "Confirmado",
  rechazado: "Rechazado",
};

const CLASE_CAMPO = "rounded-md border border-zinc-300 px-3 py-2 font-normal text-zinc-900";

export default async function PaginaPagos({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { id } = await params;
  await connection();
  const { error, ok } = await searchParams;
  const { supabase } = await sesionActual();

  const { data: d } = await supabase
    .from("deportistas")
    .select("id, nombres, apellidos, mensualidad, dia_pago")
    .eq("id", id)
    .maybeSingle();
  if (!d) notFound();

  const { data: pagos } = await supabase
    .from("pagos")
    .select("id, concepto, periodo, valor, fecha, comprobante, estado, nota")
    .eq("deportista_id", id)
    .order("fecha", { ascending: false });

  const hoy = hoyEnEcuador();
  const periodo = periodoActual(hoy);
  const [anio, mes] = periodo.split("-").map(Number);
  const vence = diaDeVencimiento(d.dia_pago ?? 1, anio, mes);

  // Lo pagado y confirmado de la mensualidad de este mes.
  const pagadoMes = (pagos ?? [])
    .filter((p) => p.concepto === "mensualidad" && p.periodo === periodo && p.estado === "confirmado")
    .reduce((suma, p) => suma + Number(p.valor), 0);
  const saldo = saldoMensualidad(Number(d.mensualidad), pagadoMes);

  // Pagos de la mensualidad de este mes que aún esperan revisión.
  const pagadoPendiente = (pagos ?? [])
    .filter((p) => p.concepto === "mensualidad" && p.periodo === periodo && p.estado === "pendiente")
    .reduce((suma, p) => suma + Number(p.valor), 0);

  // Enlaces temporales (5 minutos) para ver cada comprobante.
  const conEnlace = await Promise.all(
    (pagos ?? []).map(async (p) => {
      if (!p.comprobante) return { ...p, enlace: null as string | null };
      const { data: firmado } = await supabase.storage.from("comprobantes").createSignedUrl(p.comprobante, 300);
      return { ...p, enlace: firmado?.signedUrl ?? null };
    })
  );

  const accion = registrarPago.bind(null, id);

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-8">
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <Link href="/panel" className="text-sm text-[#084E96] underline">
          ← Mis deportistas
        </Link>
        <h1 className="text-2xl font-semibold text-[#084E96]">
          Pagos de {d.nombres} {d.apellidos}
        </h1>

        {ok && <p className="rounded-md bg-[#FFD109]/20 p-3 text-sm text-zinc-800">{ok}</p>}
        {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-[#E20612]">{error}</p>}

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Mensualidad de {periodo}</h2>
          <p className="mt-2 text-sm text-zinc-700">Valor: US$ {Number(d.mensualidad).toFixed(2)}</p>
          <p className="text-sm text-zinc-700">Pagado y confirmado: US$ {pagadoMes.toFixed(2)}</p>
          {pagadoPendiente > 0 && (
            <p className="text-sm text-zinc-700">
              En revisión (aún no cuenta para el saldo): US$ {pagadoPendiente.toFixed(2)}
            </p>
          )}
          <p className="text-sm font-semibold text-zinc-900">Saldo pendiente: US$ {saldo.toFixed(2)}</p>
          <p className="text-sm text-zinc-700">Vence el: {vence}</p>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Registrar un pago</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Puedes pagar en partes. El pago queda pendiente hasta que el administrador lo confirme.
          </p>
          <form action={accion} className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-medium">
              Concepto
              <select name="concepto" required defaultValue="mensualidad" className={CLASE_CAMPO}>
                {CONCEPTOS.map((c) => (
                  <option key={c.valor} value={c.valor}>{c.nombre}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Mes del pago (AAAA-MM)
              <input name="periodo" placeholder={periodo} defaultValue={periodo} className={CLASE_CAMPO} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Valor en USD
              <input name="valor" inputMode="decimal" required placeholder={saldo.toFixed(2)} className={CLASE_CAMPO} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Fecha del pago
              <input name="fecha" type="date" required defaultValue={hoy} className={CLASE_CAMPO} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
              Comprobante (foto o PDF, máximo 8 MB)
              <input name="comprobante" type="file" required accept="image/jpeg,image/png,application/pdf" className={CLASE_CAMPO} />
            </label>
            <button type="submit" className="rounded-md bg-[#E20612] px-4 py-3 font-semibold text-white hover:opacity-90 sm:col-span-2">
              Enviar pago
            </button>
          </form>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-semibold text-zinc-900">Historial</h2>
          {conEnlace.length === 0 && <p className="text-sm text-zinc-600">Aún no hay pagos registrados.</p>}
          <ul className="flex flex-col gap-3">
            {conEnlace.map((p) => (
              <li key={p.id} className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="font-medium text-zinc-900">
                  {nombreConcepto(p.concepto)} {p.periodo ? `· ${p.periodo}` : ""}
                </p>
                <p className="text-sm text-zinc-700">
                  US$ {Number(p.valor).toFixed(2)} · {p.fecha} · {ETIQUETA_ESTADO[p.estado] ?? p.estado}
                </p>
                {p.nota && <p className="text-sm text-zinc-600">Nota del club: {p.nota}</p>}
                {p.enlace && (
                  <a href={p.enlace} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm font-medium text-[#084E96] underline">
                    Ver comprobante
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

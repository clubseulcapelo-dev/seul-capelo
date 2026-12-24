export const instant = false;
import Link from "next/link";
import { sesionActual } from "@/lib/sesion";
import { cerrarSesion } from "@/app/panel/acciones";
import { edadEn, grupoPorEdad, hoyEnEcuador } from "@/lib/grupos";

export default async function PaginaPanel({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string }>;
}) {
  const { ok } = await searchParams;
  const { supabase, perfil } = await sesionActual();

  const { data: deportistas } = await supabase
    .from("deportistas")
    .select("id, nombres, apellidos, fecha_nacimiento, cinturon, mensualidad, estado, foto")
    .order("nombres");

  const hoy = hoyEnEcuador();

  // Foto de cada deportista con enlace temporal (5 minutos).
  const fotos: Record<string, string> = {};
  for (const d of deportistas ?? []) {
    if (d.foto) {
      const { data: firmada } = await supabase.storage.from("fotos").createSignedUrl(d.foto, 300);
      if (firmada?.signedUrl) fotos[d.id] = firmada.signedUrl;
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-8">
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-[#084E96]">Mis deportistas</h1>
          <form action={cerrarSesion}>
            <button type="submit" className="text-sm text-zinc-600 underline">
              Salir
            </button>
          </form>
        </header>

        {ok && (
          <p className="rounded-md bg-[#FFD109]/20 p-3 text-sm text-zinc-800">{ok}</p>
        )}

        {(deportistas ?? []).length === 0 && (
          <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
            <p className="text-zinc-700">Aún no tienes deportistas registrados.</p>
          </div>
        )}

        <ul className="flex flex-col gap-4">
          {(deportistas ?? []).map((d) => {
            const edad = edadEn(d.fecha_nacimiento, hoy);
            const grupo = grupoPorEdad(edad);
            return (
              <li key={d.id} className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {fotos[d.id] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={fotos[d.id]} alt={`Foto de ${d.nombres}`} className="h-16 w-16 shrink-0 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs text-zinc-500">Sin foto</div>
                    )}
                    <div>
                    <p className="text-lg font-semibold text-zinc-900">
                      {d.nombres} {d.apellidos}
                    </p>
                    <p className="text-sm text-zinc-600">
                      {edad} años · Cinturón {d.cinturon}
                    </p>
                    <p className="text-sm text-zinc-600">
                      {grupo
                        ? `${grupo.nombre}: ${grupo.dias}, ${grupo.horario}`
                        : "Fuera de los grupos por edad: consulta con el administrador"}
                    </p>
                    <p className="text-sm text-zinc-600">Mensualidad: US$ {Number(d.mensualidad).toFixed(2)}</p>
                  </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <Link href={`/panel/${d.id}`} className="text-sm font-medium text-[#084E96] underline">
                      Editar
                    </Link>
                    <Link href={`/panel/${d.id}/pagos`} className="text-sm font-medium text-[#E20612] underline">
                      Pagos
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <Link
          href="/panel/nuevo"
          className="rounded-md bg-[#E20612] px-4 py-3 text-center font-semibold text-white hover:opacity-90"
        >
          Agregar deportista
        </Link>

        <p className="text-center text-xs text-zinc-500">Sesión de {perfil.nombres || "padre/madre"}</p>
      </main>
    </div>
  );
}

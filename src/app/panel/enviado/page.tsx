export const instant = false;
import Link from "next/link";
import { sesionActual } from "@/lib/sesion";

// El enlace del grupo solo se muestra aquí, después de enviar la ficha.
export default async function PaginaEnviado({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const { supabase } = await sesionActual();

  const { data: d } = id
    ? await supabase.from("deportistas").select("nombres, apellidos").eq("id", id).maybeSingle()
    : { data: null };
  if (!d) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <p>No encontramos esa ficha. <Link href="/panel" className="underline">Volver</Link></p>
      </div>
    );
  }

  const enlace = process.env.CLUB_ENLACE_GRUPO;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6">
      <main className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-[#084E96]">Ficha enviada</h1>
        <p className="mt-3 text-zinc-700">
          Gracias. Registramos a {d.nombres} {d.apellidos}.
        </p>

        <div className="mt-6 rounded-md bg-[#FFD109]/20 p-4 text-sm text-zinc-800">
          {enlace ? (
            <>
              <p className="font-medium">Únete al grupo del club:</p>
              <a href={enlace} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block break-all font-medium text-[#084E96] underline">
                Abrir el grupo
              </a>
            </>
          ) : (
            <p>El administrador te enviará el enlace del grupo del club.</p>
          )}
        </div>

        <Link href="/panel" className="mt-6 inline-block font-medium text-[#084E96] underline">
          Volver a mis deportistas
        </Link>
      </main>
    </div>
  );
}

export const instant = false;
import Link from "next/link";
import { sesionActual } from "@/lib/sesion";
import { guardarFicha } from "@/app/panel/acciones";
import { FormularioFicha } from "@/app/panel/formulario-ficha";

export default async function PaginaNuevaFicha({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  await sesionActual();

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-8">
      <main className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-sm">
        <Link href="/panel" className="text-sm text-[#084E96] underline">
          ← Volver
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-[#084E96]">Nueva ficha</h1>
        <p className="mt-1 mb-6 text-sm text-zinc-600">Los campos con * son obligatorios.</p>
        <FormularioFicha accion={guardarFicha} error={error} />
      </main>
    </div>
  );
}

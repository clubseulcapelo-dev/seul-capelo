export const instant = false;
import Link from "next/link";
import { registrar } from "@/app/acceso/acciones";

export default async function PaginaRegistro({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6">
      <main className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#084E96]">Crear cuenta</h1>
        <p className="mt-1 text-sm text-zinc-600">Para padres y deportistas adultos.</p>

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-[#E20612]">
            {error}
          </p>
        )}

        <form action={registrar} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm font-medium text-zinc-800">
            Nombres y apellidos
            <input name="nombres" required className="rounded-md border border-zinc-300 px-3 py-2 font-normal" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-zinc-800">
            Correo
            <input name="correo" type="email" required autoComplete="email" className="rounded-md border border-zinc-300 px-3 py-2 font-normal" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-zinc-800">
            Clave (mínimo 8 caracteres)
            <input name="clave" type="password" required minLength={8} autoComplete="new-password" className="rounded-md border border-zinc-300 px-3 py-2 font-normal" />
          </label>
          <button type="submit" className="mt-2 rounded-md bg-[#E20612] px-4 py-2 font-semibold text-white hover:opacity-90">
            Crear cuenta
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          ¿Ya tienes cuenta?{" "}
          <Link href="/ingresar" className="font-medium text-[#084E96] underline">
            Ingresar
          </Link>
        </p>
      </main>
    </div>
  );
}

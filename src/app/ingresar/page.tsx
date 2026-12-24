export const instant = false;
import Link from "next/link";
import { ingresar } from "@/app/acceso/acciones";

export default async function PaginaIngresar({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; revisa?: string }>;
}) {
  const { error, revisa } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6">
      <main className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#084E96]">Ingresar</h1>

        {revisa && (
          <p className="mt-4 rounded-md bg-[#FFD109]/20 p-3 text-sm text-zinc-800">
            Revisa tu correo y confirma tu cuenta. Después ingresa aquí.
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-[#E20612]">
            {error}
          </p>
        )}

        <form action={ingresar} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm font-medium text-zinc-800">
            Correo
            <input name="correo" type="email" required autoComplete="email" className="rounded-md border border-zinc-300 px-3 py-2 font-normal" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-zinc-800">
            Clave
            <input name="clave" type="password" required autoComplete="current-password" className="rounded-md border border-zinc-300 px-3 py-2 font-normal" />
          </label>
          <button type="submit" className="mt-2 rounded-md bg-[#E20612] px-4 py-2 font-semibold text-white hover:opacity-90">
            Ingresar
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          ¿No tienes cuenta?{" "}
          <Link href="/registro" className="font-medium text-[#084E96] underline">
            Crear cuenta
          </Link>
        </p>
      </main>
    </div>
  );
}

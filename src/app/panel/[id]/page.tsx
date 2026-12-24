export const instant = false;
import Link from "next/link";
import { notFound } from "next/navigation";
import { sesionActual } from "@/lib/sesion";
import { actualizarFicha } from "@/app/panel/acciones";
import { FormularioFicha } from "@/app/panel/formulario-ficha";

export default async function PaginaEditarFicha({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const { supabase } = await sesionActual();

  // Si no es suyo, la base de datos no lo devuelve y aquí se muestra "no encontrado".
  const { data: d } = await supabase.from("deportistas").select("*").eq("id", id).maybeSingle();
  if (!d) notFound();

  const { data: rep } = await supabase.from("representantes").select("*").eq("deportista_id", id).maybeSingle();
  const { data: sal } = await supabase.from("salud").select("*").eq("deportista_id", id).maybeSingle();

  const valores = {
    nombres: d.nombres,
    apellidos: d.apellidos,
    cedula: d.cedula,
    fecha_nacimiento: d.fecha_nacimiento,
    sexo: d.sexo,
    fecha_ingreso: d.fecha_ingreso,
    dia_pago: String(d.dia_pago ?? ""),
    mensualidad: String(d.mensualidad ?? ""),
    cinturon: d.cinturon,
    fecha_ultimo_ascenso: d.fecha_ultimo_ascenso,
    club_anterior: d.club_anterior,
    nombre_padre: rep?.nombre_padre,
    celular_padre: rep?.celular_padre,
    nombre_madre: rep?.nombre_madre,
    celular_madre: rep?.celular_madre,
    correo: rep?.correo,
    representante_legal: rep?.representante_legal,
    contacto_emergencia: rep?.contacto_emergencia,
    condiciones_medicas: sal?.condiciones_medicas,
    alergias: sal?.alergias,
    lesiones: sal?.lesiones,
  };

  const accion = actualizarFicha.bind(null, id);

  // Foto actual con enlace temporal (5 minutos).
  let fotoUrl: string | null = null;
  if (d.foto) {
    const { data: firmada } = await supabase.storage.from("fotos").createSignedUrl(d.foto, 300);
    fotoUrl = firmada?.signedUrl ?? null;
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-8">
      <main className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-sm">
        <Link href="/panel" className="text-sm text-[#084E96] underline">
          ← Volver
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-[#084E96]">
          {d.nombres} {d.apellidos}
        </h1>
        <p className="mt-1 mb-6 text-sm text-zinc-600">Puedes corregir los datos. El consentimiento ya quedó registrado.</p>
        <FormularioFicha accion={accion} valores={valores} editar error={error} fotoUrl={fotoUrl} />
      </main>
    </div>
  );
}

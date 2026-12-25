"use server";

import { redirect } from "next/navigation";
import { sesionActual } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { hoyEnEcuador } from "@/lib/grupos";
import { VERSION_CONSENTIMIENTO } from "@/lib/textos";

const CINTURONES = ["blanco", "amarillo", "naranja", "verde", "azul", "rojo", "negro"];

function texto(formData: FormData, campo: string): string {
  return String(formData.get(campo) ?? "").trim();
}

// Texto opcional: si viene vacío se guarda como null.
function textoOpcional(formData: FormData, campo: string): string | null {
  const v = texto(formData, campo);
  return v === "" ? null : v;
}

function numeroOpcional(formData: FormData, campo: string): number | null {
  const v = texto(formData, campo);
  if (v === "") return null;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}

const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"];
const MAX_FOTO_BYTES = 5 * 1024 * 1024;

// Foto opcional del deportista. Devuelve el archivo, null si no hay, o un mensaje de error.
function fotoDeFormulario(formData: FormData): File | null | string {
  const f = formData.get("foto");
  if (!(f instanceof File) || f.size === 0) return null;
  if (!TIPOS_FOTO.includes(f.type)) return "La foto debe ser JPG, PNG o WebP.";
  if (f.size > MAX_FOTO_BYTES) return "La foto supera 5 MB.";
  return f;
}

async function subirFoto(
  supabase: Awaited<ReturnType<typeof crearClienteServidor>>,
  deportistaId: string,
  archivo: File
): Promise<string> {
  const ruta = `${deportistaId}/${Date.now()}-${archivo.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-60)}`;
  const { error } = await supabase.storage.from("fotos").upload(ruta, archivo, {
    contentType: archivo.type,
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return ruta;
}

// Lee y valida la ficha. Devuelve un mensaje de error si algo falta o no es válido.
function leerFicha(formData: FormData, exigirConsentimiento = true) {
  const nombres = texto(formData, "nombres");
  const apellidos = texto(formData, "apellidos");
  const fechaNacimiento = texto(formData, "fecha_nacimiento");
  const sexo = texto(formData, "sexo");
  const fechaIngreso = textoOpcional(formData, "fecha_ingreso") ?? hoyEnEcuador();

  if (!nombres || !apellidos) return "Escribe nombres y apellidos del deportista.";
  if (!fechaNacimiento) return "Escribe la fecha de nacimiento.";
  if (sexo !== "M" && sexo !== "F") return "Elige el sexo del deportista.";
  if (exigirConsentimiento && formData.get("consentimiento_datos") !== "on")
    return "Debes aceptar el uso de datos para inscribir al deportista.";

  // Si nunca ha entrenado: cinturón blanco y sin fecha de ascenso.
  const entrenoAntes = formData.get("ha_entrenado") === "on";
  let cinturon = "blanco";
  let fechaAscenso: string | null = null;
  if (entrenoAntes) {
    cinturon = texto(formData, "cinturon");
    if (!CINTURONES.includes(cinturon)) return "Elige un cinturón válido.";
    fechaAscenso = textoOpcional(formData, "fecha_ultimo_ascenso");
  }

  const diaPagoTexto = texto(formData, "dia_pago");
  // Por defecto, el club cobra del 1 al 5 de cada mes: el vencimiento es el día 5.
  const diaPago = diaPagoTexto === "" ? 5 : Number(diaPagoTexto);
  if (!Number.isInteger(diaPago) || diaPago < 1 || diaPago > 31) return "El día de pago debe ser de 1 a 31.";

  const mensualidad = numeroOpcional(formData, "mensualidad") ?? 50;
  if (Number.isNaN(mensualidad) || mensualidad < 0) return "La mensualidad no es válida.";

  const peso = numeroOpcional(formData, "peso");
  const estatura = numeroOpcional(formData, "estatura");
  if (Number.isNaN(peso) || Number.isNaN(estatura)) return "Peso o estatura no válidos.";

  const foto = fotoDeFormulario(formData);
  if (typeof foto === "string") return foto;

  return {
    foto,
    deportista: {
      nombres,
      apellidos,
      cedula: textoOpcional(formData, "cedula"),
      fecha_nacimiento: fechaNacimiento,
      sexo,
      fecha_ingreso: fechaIngreso,
      cinturon,
      fecha_ultimo_ascenso: fechaAscenso,
      club_anterior: textoOpcional(formData, "club_anterior"),
      dia_pago: diaPago,
      mensualidad,
    },
    representante: {
      nombre_padre: textoOpcional(formData, "nombre_padre"),
      celular_padre: textoOpcional(formData, "celular_padre"),
      nombre_madre: textoOpcional(formData, "nombre_madre"),
      celular_madre: textoOpcional(formData, "celular_madre"),
      correo: textoOpcional(formData, "correo"),
      representante_legal: textoOpcional(formData, "representante_legal"),
      contacto_emergencia: textoOpcional(formData, "contacto_emergencia"),
    },
    salud: {
      condiciones_medicas: textoOpcional(formData, "condiciones_medicas"),
      alergias: textoOpcional(formData, "alergias"),
      lesiones: textoOpcional(formData, "lesiones"),
    },
    medidas: peso !== null || estatura !== null ? { peso, estatura, fecha: fechaIngreso } : null,
    fotos: formData.get("consentimiento_fotos") === "on",
  };
}

export async function guardarFicha(formData: FormData) {
  const { supabase, user, perfil } = await sesionActual();
  const f = leerFicha(formData);
  if (typeof f === "string") redirect(`/panel/nuevo?error=${encodeURIComponent(f)}`);

  // Si el alumno ya fue cargado por el club, no se crea otra ficha:
  // se envía una solicitud y el administrador confirma la vinculación.
  const { data: precargadoId } = await supabase.rpc("buscar_precargado", {
    p_nombres: f.deportista.nombres,
    p_apellidos: f.deportista.apellidos,
    p_fecha: f.deportista.fecha_nacimiento ?? null,
    p_cedula: f.deportista.cedula ?? null,
  });
  if (precargadoId) {
    const { error: solicitudError } = await supabase.from("solicitudes_vinculo").insert({
      club_id: perfil.club_id,
      deportista_id: precargadoId,
      solicitante_id: user.id,
      datos: {
        deportista: f.deportista,
        representante: f.representante,
        salud: f.salud,
        consentimientos: [
          { tipo: "datos", version_texto: VERSION_CONSENTIMIENTO, aceptado: true },
          { tipo: "fotos_videos", version_texto: VERSION_CONSENTIMIENTO, aceptado: f.fotos },
        ],
      },
    });
    if (solicitudError)
      redirect(`/panel/nuevo?error=${encodeURIComponent("No se pudo enviar la solicitud: " + solicitudError.message)}`);
    const aviso = f.foto
      ? "Enviamos tu solicitud. El administrador confirmará la vinculación con tu hijo. La foto la puedes subir cuando esté aprobada."
      : "Enviamos tu solicitud. El administrador confirmará la vinculación con tu hijo.";
    redirect(`/panel?ok=${encodeURIComponent(aviso)}`);
  }

  const { data: dep, error } = await supabase
    .from("deportistas")
    .insert({ ...f.deportista, club_id: perfil.club_id, creado_por: user.id })
    .select("id")
    .single();
  if (error || !dep) {
    redirect(`/panel/nuevo?error=${encodeURIComponent("No se pudo guardar la ficha: " + (error?.message ?? "sin respuesta"))}`);
  }
  const id = dep.id;

  // Si algo falla después, se borra el deportista para no dejar una ficha a medias.
  const deshacer = async (mensaje: string): Promise<never> => {
    await supabase.from("deportistas").delete().eq("id", id);
    redirect(`/panel/nuevo?error=${encodeURIComponent(mensaje)}`);
  };

  if (f.foto) {
    try {
      const ruta = await subirFoto(supabase, id, f.foto);
      const u = await supabase.from("deportistas").update({ foto: ruta }).eq("id", id);
      if (u.error) await deshacer("No se pudo guardar la foto: " + u.error.message);
    } catch (e) {
      await deshacer("No se pudo subir la foto: " + (e as Error).message);
    }
  }

  const r = await supabase
    .from("representantes")
    .insert({ ...f.representante, club_id: perfil.club_id, deportista_id: id });
  if (r.error) await deshacer("No se pudo guardar el representante: " + r.error.message);

  const s = await supabase.from("salud").insert({ ...f.salud, club_id: perfil.club_id, deportista_id: id });
  if (s.error) await deshacer("No se pudo guardar la ficha de salud: " + s.error.message);

  const c = await supabase.from("consentimientos").insert([
    {
      club_id: perfil.club_id,
      deportista_id: id,
      tipo: "datos",
      version_texto: VERSION_CONSENTIMIENTO,
      aceptado: true,
      aceptado_por: user.id,
    },
    {
      club_id: perfil.club_id,
      deportista_id: id,
      tipo: "fotos_videos",
      version_texto: VERSION_CONSENTIMIENTO,
      aceptado: f.fotos,
      aceptado_por: user.id,
    },
  ]);
  if (c.error) await deshacer("No se pudo guardar el consentimiento: " + c.error.message);

  if (f.medidas) {
    const m = await supabase
      .from("deportista_medidas")
      .insert({ ...f.medidas, club_id: perfil.club_id, deportista_id: id });
    if (m.error) await deshacer("No se pudo guardar peso y estatura: " + m.error.message);
  }

  redirect(`/panel/enviado?id=${id}`);
}

export async function actualizarFicha(id: string, formData: FormData) {
  const { supabase, perfil } = await sesionActual();
  const f = leerFicha(formData, false);
  if (typeof f === "string") redirect(`/panel/${id}?error=${encodeURIComponent(f)}`);

  // Foto nueva: se sube, se guarda en la ficha y la anterior se borra.
  let rutaFoto: string | null = null;
  let fotoAnterior: string | null = null;
  if (f.foto) {
    try {
      rutaFoto = await subirFoto(supabase, id, f.foto);
    } catch (e) {
      redirect(`/panel/${id}?error=${encodeURIComponent("No se pudo subir la foto: " + (e as Error).message)}`);
    }
    const { data: actual } = await supabase.from("deportistas").select("foto").eq("id", id).maybeSingle();
    fotoAnterior = actual?.foto ?? null;
  }

  // El consentimiento no se cambia aquí: ya quedó registrado con su versión.
  const { error } = await supabase
    .from("deportistas")
    .update({ ...f.deportista, ...(rutaFoto ? { foto: rutaFoto } : {}) })
    .eq("id", id);
  if (rutaFoto && fotoAnterior) await supabase.storage.from("fotos").remove([fotoAnterior]);
  if (error) redirect(`/panel/${id}?error=${encodeURIComponent("No se pudo actualizar: " + error.message)}`);

  const rep = await supabase
    .from("representantes")
    .upsert({ ...f.representante, club_id: perfil.club_id, deportista_id: id }, { onConflict: "deportista_id" });
  if (rep.error) redirect(`/panel/${id}?error=${encodeURIComponent("No se pudo guardar el representante: " + rep.error.message)}`);

  const sal = await supabase
    .from("salud")
    .upsert({ ...f.salud, club_id: perfil.club_id, deportista_id: id }, { onConflict: "deportista_id" });
  if (sal.error) redirect(`/panel/${id}?error=${encodeURIComponent("No se pudo guardar la salud: " + sal.error.message)}`);

  if (f.medidas) {
    await supabase.from("deportista_medidas").insert({ ...f.medidas, club_id: perfil.club_id, deportista_id: id });
  }

  redirect(`/panel?ok=${encodeURIComponent("Ficha actualizada")}`);
}

export async function cerrarSesion() {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut();
  redirect("/ingresar");
}

"use server";

import { redirect } from "next/navigation";
import { sesionActual } from "@/lib/sesion";
import { CONCEPTOS, MAX_COMPROBANTE_BYTES, TIPOS_COMPROBANTE, periodoValido } from "@/lib/pagos";

function aPagos(id: string, tipo: "error" | "ok", mensaje: string): never {
  redirect(`/panel/${id}/pagos?${tipo}=${encodeURIComponent(mensaje)}`);
}

function nombreSeguro(nombre: string): string {
  return nombre.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
}

export async function registrarPago(deportistaId: string, formData: FormData) {
  const { supabase, perfil } = await sesionActual();

  const concepto = String(formData.get("concepto") ?? "");
  const periodo = String(formData.get("periodo") ?? "").trim();
  const valor = Number(String(formData.get("valor") ?? "").replace(",", "."));
  const fecha = String(formData.get("fecha") ?? "");
  const archivo = formData.get("comprobante");

  if (!CONCEPTOS.some((c) => c.valor === concepto)) aPagos(deportistaId, "error", "Elige el concepto del pago.");
  if (concepto === "mensualidad" && !periodoValido(periodo))
    aPagos(deportistaId, "error", "Para la mensualidad escribe el mes en formato AAAA-MM, por ejemplo 2027-01.");
  if (periodo !== "" && !periodoValido(periodo)) aPagos(deportistaId, "error", "El periodo debe tener formato AAAA-MM.");
  if (!Number.isFinite(valor) || valor <= 0 || valor > 10000)
    aPagos(deportistaId, "error", "El valor del pago debe ser mayor a 0.");
  if (!fecha) aPagos(deportistaId, "error", "Escribe la fecha del pago.");

  if (!(archivo instanceof File) || archivo.size === 0)
    aPagos(deportistaId, "error", "Adjunta el comprobante del pago (foto o PDF).");
  if (!TIPOS_COMPROBANTE.includes(archivo.type))
    aPagos(deportistaId, "error", "El comprobante debe ser una foto (JPG o PNG) o un PDF.");
  if (archivo.size > MAX_COMPROBANTE_BYTES)
    aPagos(deportistaId, "error", "El comprobante supera 8 MB. Súbelo con menor tamaño.");

  // Guarda el archivo en una carpeta por deportista, con nombre único.
  const ruta = `${deportistaId}/${Date.now()}-${nombreSeguro(archivo.name)}`;
  const subida = await supabase.storage.from("comprobantes").upload(ruta, archivo, {
    contentType: archivo.type,
    upsert: false,
  });
  if (subida.error) aPagos(deportistaId, "error", "No se pudo subir el comprobante: " + subida.error.message);

  const { error } = await supabase.from("pagos").insert({
    club_id: perfil.club_id,
    deportista_id: deportistaId,
    concepto,
    periodo: periodo === "" ? null : periodo,
    valor,
    fecha,
    comprobante: ruta,
    estado: "pendiente",
  });

  if (error) {
    // Si no se pudo guardar el registro, se borra el archivo subido.
    await supabase.storage.from("comprobantes").remove([ruta]);
    aPagos(deportistaId, "error", "No se pudo registrar el pago: " + error.message);
  }

  aPagos(deportistaId, "ok", "Pago enviado. Queda pendiente hasta que el administrador lo revise.");
}

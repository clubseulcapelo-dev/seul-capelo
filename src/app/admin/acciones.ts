"use server";

import { redirect } from "next/navigation";
import { sesionActual } from "@/lib/sesion";
import { CONCEPTOS, periodoValido } from "@/lib/pagos";

// Solo el administrador puede usar estas acciones.
async function soloAdmin() {
  const sesion = await sesionActual();
  if (sesion.perfil.rol !== "admin") redirect("/panel");
  return sesion;
}

// Vuelve a una pantalla de /admin con un mensaje.
function volverA(ruta: string, tipo: "ok" | "error", mensaje: string): never {
  const destino = ruta.startsWith("/admin") ? ruta : "/admin";
  const sep = destino.includes("?") ? "&" : "?";
  redirect(`${destino}${sep}${tipo}=${encodeURIComponent(mensaje)}`);
}

export async function decidirPago(formData: FormData) {
  const { supabase, user } = await soloAdmin();
  const pagoId = String(formData.get("pago_id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const nota = String(formData.get("nota") ?? "").trim().slice(0, 300);
  const volver = String(formData.get("volver") ?? "/admin");

  if (decision !== "confirmado" && decision !== "rechazado")
    volverA(volver, "error", "Decisión no válida.");
  if (decision === "rechazado" && nota === "")
    volverA(volver, "error", "Para rechazar un pago escribe el motivo en la nota.");

  const { error } = await supabase
    .from("pagos")
    .update({ estado: decision, nota: nota || null, revisado_por: user.id })
    .eq("id", pagoId);
  if (error) volverA(volver, "error", "No se pudo guardar: " + error.message);

  volverA(volver, "ok", decision === "confirmado" ? "Pago confirmado." : "Pago rechazado.");
}

export async function aprobarVinculo(formData: FormData) {
  const { supabase } = await soloAdmin();
  const solicitudId = String(formData.get("solicitud_id") ?? "");
  const { error } = await supabase.rpc("aprobar_vinculo", { p_solicitud: solicitudId });
  if (error) volverA("/admin", "error", "No se pudo aprobar: " + error.message);
  volverA("/admin", "ok", "Vinculación aprobada. La ficha ya está a nombre del padre.");
}

export async function rechazarVinculo(formData: FormData) {
  const { supabase, user } = await soloAdmin();
  const solicitudId = String(formData.get("solicitud_id") ?? "");
  const nota = String(formData.get("nota") ?? "").trim().slice(0, 300);
  if (nota === "") volverA("/admin", "error", "Para rechazar una solicitud escribe el motivo en la nota.");

  const { error } = await supabase
    .from("solicitudes_vinculo")
    .update({ estado: "rechazada", nota, revisado_por: user.id, revisado_en: new Date().toISOString() })
    .eq("id", solicitudId);
  if (error) volverA("/admin", "error", "No se pudo rechazar: " + error.message);
  volverA("/admin", "ok", "Solicitud rechazada.");
}

export async function actualizarCobro(deportistaId: string, formData: FormData) {
  const { supabase } = await soloAdmin();
  const ruta = `/admin/${deportistaId}`;
  const mensualidad = Number(String(formData.get("mensualidad") ?? "").replace(",", "."));
  const diaPago = Number(formData.get("dia_pago"));
  const estado = String(formData.get("estado") ?? "");

  if (!Number.isFinite(mensualidad) || mensualidad < 0 || mensualidad > 1000)
    volverA(ruta, "error", "La mensualidad debe estar entre 0 y 1000.");
  if (!Number.isInteger(diaPago) || diaPago < 1 || diaPago > 31)
    volverA(ruta, "error", "El día de pago debe ser de 1 a 31.");
  if (!["activo", "lesionado", "retirado"].includes(estado))
    volverA(ruta, "error", "Estado no válido.");

  const { error } = await supabase
    .from("deportistas")
    .update({ mensualidad, dia_pago: diaPago, estado })
    .eq("id", deportistaId);
  if (error) volverA(ruta, "error", "No se pudo guardar: " + error.message);

  volverA(ruta, "ok", "Datos de cobro guardados.");
}

// Pago registrado por el administrador: ya queda confirmado (por ejemplo, el Pack Arranque Seul).
export async function registrarPagoAdmin(deportistaId: string, formData: FormData) {
  const { supabase, user, perfil } = await soloAdmin();
  const ruta = `/admin/${deportistaId}`;
  const concepto = String(formData.get("concepto") ?? "");
  const periodo = String(formData.get("periodo") ?? "").trim();
  const valor = Number(String(formData.get("valor") ?? "").replace(",", "."));
  const fecha = String(formData.get("fecha") ?? "");
  const nota = String(formData.get("nota") ?? "").trim().slice(0, 300);

  if (!CONCEPTOS.some((c) => c.valor === concepto)) volverA(ruta, "error", "Elige el concepto.");
  if (periodo !== "" && !periodoValido(periodo))
    volverA(ruta, "error", "El periodo debe tener formato AAAA-MM, por ejemplo 2027-01.");
  if (concepto === "mensualidad" && periodo === "")
    volverA(ruta, "error", "Para la mensualidad escribe el mes (AAAA-MM).");
  if (!Number.isFinite(valor) || valor <= 0 || valor > 10000)
    volverA(ruta, "error", "El valor debe ser mayor a 0.");
  if (!fecha) volverA(ruta, "error", "Escribe la fecha del pago.");

  const { error } = await supabase.from("pagos").insert({
    club_id: perfil.club_id,
    deportista_id: deportistaId,
    concepto,
    periodo: periodo === "" ? null : periodo,
    valor,
    fecha,
    estado: "confirmado",
    revisado_por: user.id,
    nota: nota || "Registrado por el administrador",
  });
  if (error) volverA(ruta, "error", "No se pudo registrar: " + error.message);

  volverA(ruta, "ok", "Pago registrado y confirmado.");
}

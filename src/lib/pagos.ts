// Conceptos de pago del club y reglas de saldo.
import { diaDeVencimiento } from "@/lib/grupos";

export const CONCEPTOS = [
  { valor: "mensualidad", nombre: "Mensualidad" },
  { valor: "inscripcion", nombre: "Inscripción" },
  { valor: "semestre", nombre: "Semestre" },
  { valor: "pack", nombre: "Pack Arranque Seul" },
  { valor: "uniforme", nombre: "Uniforme" },
  { valor: "competencia", nombre: "Competencia" },
  { valor: "ascenso", nombre: "Ascenso" },
] as const;

export const TIPOS_COMPROBANTE = ["image/jpeg", "image/png", "application/pdf"];
export const MAX_COMPROBANTE_BYTES = 8 * 1024 * 1024;

export function nombreConcepto(valor: string): string {
  return CONCEPTOS.find((c) => c.valor === valor)?.nombre ?? valor;
}

// Saldo de la mensualidad de un mes: lo que falta para completar el valor mensual.
// Solo cuentan los pagos confirmados por el administrador.
export function saldoMensualidad(mensualidad: number, pagadoConfirmado: number): number {
  return Math.max(0, Math.round((mensualidad - pagadoConfirmado) * 100) / 100);
}

// Periodo en formato AAAA-MM (por ejemplo, 2027-01).
export function periodoValido(periodo: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(periodo);
}

// Periodo del mes actual en Ecuador.
export function periodoActual(hoy: string): string {
  return hoy.slice(0, 7);
}

// Días entre dos fechas AAAA-MM-DD (negativo si "hasta" ya pasó).
function diasEntre(desde: string, hasta: string): number {
  const [y1, m1, d1] = desde.split("-").map(Number);
  const [y2, m2, d2] = hasta.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

export type EstadoCobro = "al_dia" | "por_vencer" | "atrasado" | "no_cobra";

// Estado de cobro del mes actual. Solo cuentan pagos confirmados.
// Aviso: desde 5 días antes del vencimiento hasta ponerse al día.
export function estadoCobro(args: {
  hoy: string;
  diaPago: number;
  mensualidad: number;
  pagadoConfirmado: number;
  estadoDeportista: string;
}) {
  const [anio, mes] = periodoActual(args.hoy).split("-").map(Number);
  const vence = diaDeVencimiento(args.diaPago, anio, mes);
  const dias = diasEntre(args.hoy, vence);

  if (args.estadoDeportista !== "activo") {
    return { estado: "no_cobra" as EstadoCobro, vence, dias, saldo: 0, avisar: false };
  }
  const saldo = saldoMensualidad(args.mensualidad, args.pagadoConfirmado);
  if (saldo <= 0) return { estado: "al_dia" as EstadoCobro, vence, dias, saldo, avisar: false };
  return {
    estado: (dias < 0 ? "atrasado" : "por_vencer") as EstadoCobro,
    vence,
    dias,
    saldo,
    avisar: dias <= 5,
  };
}

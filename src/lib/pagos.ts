// Conceptos de pago del club y reglas de saldo.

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

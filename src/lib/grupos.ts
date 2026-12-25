// Reglas del club: grupos por edad, horarios y vencimientos.
// Zona horaria del club: America/Guayaquil.

export const ZONA_CLUB = "America/Guayaquil";

// Fecha de hoy en Ecuador, formato AAAA-MM-DD.
export function hoyEnEcuador(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: ZONA_CLUB });
}

// Edad en años cumplidos a una fecha dada (formato AAAA-MM-DD).
// Devuelve null si no hay fecha de nacimiento (por ejemplo, alumnos cargados sin fecha).
export function edadEn(fechaNacimiento: string | null, fecha: string): number | null {
  if (!fechaNacimiento) return null;
  const [ny, nm, nd] = fechaNacimiento.split("-").map(Number);
  const [y, m, d] = fecha.split("-").map(Number);
  let edad = y - ny;
  if (m < nm || (m === nm && d < nd)) edad -= 1;
  return edad;
}

export type Grupo = {
  numero: 1 | 2 | 3;
  nombre: string;
  dias: string;
  horario: string;
};

// 1 = 4 a 6 años; 2 = 7 a 11; 3 = 12 o más.
export function grupoPorEdad(edad: number): Grupo | null {
  if (edad >= 4 && edad <= 6)
    return { numero: 1, nombre: "Grupo 1", dias: "lunes, miércoles y viernes", horario: "16:15 a 17:00" };
  if (edad >= 7 && edad <= 11)
    return { numero: 2, nombre: "Grupo 2", dias: "lunes a viernes", horario: "17:00 a 18:00" };
  if (edad >= 12)
    return { numero: 3, nombre: "Grupo 3", dias: "lunes a viernes", horario: "18:00 a 19:00" };
  return null; // menor de 4: revisar con el administrador
}

// Día de vencimiento del mes. Si el mes no tiene ese día, es el último día del mes.
export function diaDeVencimiento(diaPago: number, anio: number, mes: number): string {
  const ultimoDia = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  const dia = Math.min(diaPago, ultimoDia);
  return `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

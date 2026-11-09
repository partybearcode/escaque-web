import type { Coleccion } from '@/types';

const CLAVE = 'escaque.progreso';

export interface Progreso {
  resueltos: Record<string, number[]>;
  ultimo: { coleccionId: number; numero: number } | null;
}

const VACIO: Progreso = { resueltos: {}, ultimo: null };

export function leerProgreso(): Progreso {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Partial<Progreso>;
    const resueltos = datos.resueltos && !Array.isArray(datos.resueltos) ? datos.resueltos : {};
    return { resueltos, ultimo: datos.ultimo ?? null };
  } catch {
    return VACIO;
  }
}

function guardar(progreso: Progreso) {
  localStorage.setItem(CLAVE, JSON.stringify(progreso));
}

export function guardarUltimo(coleccionId: number, numero: number) {
  guardar({ ...leerProgreso(), ultimo: { coleccionId, numero } });
}

export function resueltosEn(coleccionId: number): number[] {
  return leerProgreso().resueltos[coleccionId] ?? [];
}

export function totalResueltos(): number {
  return new Set(Object.values(leerProgreso().resueltos).flat()).size;
}

export function marcarResuelto(coleccionId: number, puzzleId: number) {
  const progreso = leerProgreso();
  const actuales = progreso.resueltos[coleccionId] ?? [];
  if (actuales.includes(puzzleId)) return;
  guardar({ ...progreso, resueltos: { ...progreso.resueltos, [coleccionId]: [...actuales, puzzleId] } });
}

export function progresoColeccion(coleccion: Coleccion): { hechos: number; total: number; porcentaje: number } {
  const total = coleccion.numPuzzles;
  const hechos = Math.min(total, coleccion.resueltos ?? resueltosEn(coleccion.id).length);
  return { hechos, total, porcentaje: total ? Math.round((hechos / total) * 100) : 0 };
}

export function borrarProgreso() {
  localStorage.removeItem(CLAVE);
}

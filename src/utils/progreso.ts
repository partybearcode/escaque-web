import type { Coleccion } from '@/types';

const CLAVE = 'escaque.progreso';

export interface Progreso {
  resueltos: string[];
  ultimo: { coleccionId: number; numero: number } | null;
}

const VACIO: Progreso = { resueltos: [], ultimo: null };

export function clavePuzzle(coleccionId: number, numero: number): string {
  return `${coleccionId}-${numero}`;
}

export function leerProgreso(): Progreso {
  try {
    return { ...VACIO, ...(JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Partial<Progreso>) };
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

export function marcarResuelto(coleccionId: number, numero: number) {
  const progreso = leerProgreso();
  const clave = clavePuzzle(coleccionId, numero);
  if (!progreso.resueltos.includes(clave)) guardar({ ...progreso, resueltos: [...progreso.resueltos, clave] });
}

export function progresoColeccion(coleccion: Coleccion): { hechos: number; total: number; porcentaje: number } {
  const { resueltos } = leerProgreso();
  const total = coleccion.puzzles.length;
  const hechos = coleccion.puzzles.filter((_, i) => resueltos.includes(clavePuzzle(coleccion.id, i + 1))).length;
  return { hechos, total, porcentaje: Math.round((hechos / total) * 100) };
}

export function borrarProgreso() {
  localStorage.removeItem(CLAVE);
}

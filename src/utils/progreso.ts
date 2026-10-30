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

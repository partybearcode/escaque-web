export type Calificacion = 'mejor' | 'buena' | 'imprecision' | 'error' | 'grave';

interface DatosCalificacion {
  nombre: string;
  plural: string;
  simbolo: string | null;
}

export const CALIFICACIONES: Record<Calificacion, DatosCalificacion> = {
  mejor: { nombre: 'Mejor jugada', plural: 'Mejores', simbolo: null },
  buena: { nombre: 'Buena jugada', plural: 'Buenas', simbolo: null },
  imprecision: { nombre: 'Imprecisión', plural: 'Imprecisiones', simbolo: '?!' },
  error: { nombre: 'Error', plural: 'Errores', simbolo: '?' },
  grave: { nombre: 'Error grave', plural: 'Errores graves', simbolo: '??' },
};

export const ORDEN_CALIFICACIONES = Object.keys(CALIFICACIONES) as Calificacion[];

export function probabilidadDeGanar(centipeones: number): number {
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * centipeones)) - 1);
}

export function perdidaDeVentaja(antes: number, despues: number): number {
  return Math.max(0, probabilidadDeGanar(antes) - probabilidadDeGanar(despues));
}

export function calificarPerdida(perdida: number): Calificacion {
  if (perdida < 2) return 'mejor';
  if (perdida < 5) return 'buena';
  if (perdida < 10) return 'imprecision';
  if (perdida < 20) return 'error';
  return 'grave';
}

export function calificar(antes: number, despues: number): Calificacion {
  return calificarPerdida(perdidaDeVentaja(antes, despues));
}

export function precisionDeJugada(perdida: number): number {
  return Math.min(100, Math.max(0, 103.1668 * Math.exp(-0.04354 * perdida) - 3.1669));
}

export function precisionMedia(perdidas: number[]): number | null {
  if (!perdidas.length) return null;
  const suma = perdidas.reduce((total, perdida) => total + precisionDeJugada(perdida), 0);
  return Math.round(suma / perdidas.length);
}

export function contarCalificaciones(calificaciones: Calificacion[]): Record<Calificacion, number> {
  const cuenta = { mejor: 0, buena: 0, imprecision: 0, error: 0, grave: 0 };
  calificaciones.forEach((calificacion) => cuenta[calificacion]++);
  return cuenta;
}

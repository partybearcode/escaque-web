import type { OrdenColecciones } from '@/services/coleccionService';

export const MAX_PUZZLES = 10000;
export const MIN_BUSQUEDA = 2;
export const MAX_BUSQUEDA = 60;

export const ORDENES: { valor: OrdenColecciones; texto: string }[] = [
  { valor: 'recomendadas', texto: 'Recomendadas' },
  { valor: 'nombre', texto: 'Nombre, de la A a la Z' },
  { valor: 'recientes', texto: 'Más recientes' },
];

const CARACTERES_BUSQUEDA = /^[\p{L}\p{N} .,'()-]+$/u;
const ENTERO = /^\d+$/;

export function validarBusqueda(texto: string): string | undefined {
  const limpio = texto.trim();
  if (!limpio) return undefined;
  if (limpio.length < MIN_BUSQUEDA) return `Escribe al menos ${MIN_BUSQUEDA} caracteres para buscar`;
  if (limpio.length > MAX_BUSQUEDA) return `Máximo ${MAX_BUSQUEDA} caracteres`;
  if (!CARACTERES_BUSQUEDA.test(limpio)) return 'Usa solo letras, números, espacios, puntos, comas y guiones';
  return undefined;
}

function validarNumero(valor: string): string | undefined {
  if (!valor.trim()) return undefined;
  if (!ENTERO.test(valor.trim())) return 'Escribe un número entero, sin decimales';
  if (Number(valor) > MAX_PUZZLES) return `Como mucho ${MAX_PUZZLES}`;
  return undefined;
}

export interface ErroresRango {
  min?: string;
  max?: string;
}

export function validarRango(min: string, max: string): ErroresRango {
  const errores: ErroresRango = { min: validarNumero(min), max: validarNumero(max) };
  if (!errores.min && !errores.max && min.trim() && max.trim() && Number(min) > Number(max)) {
    errores.max = 'El máximo no puede ser menor que el mínimo';
  }
  return errores;
}

export function numeroDe(valor: string | null): number | null {
  if (valor === null || !valor.trim() || validarNumero(valor)) return null;
  return Number(valor);
}

export function rangoValido(min: string | null, max: string | null): { min: number | null; max: number | null } {
  const errores = validarRango(min ?? '', max ?? '');
  if (errores.min || errores.max) return { min: null, max: null };
  return { min: numeroDe(min), max: numeroDe(max) };
}

export function ordenDe(valor: string | null): OrdenColecciones {
  return ORDENES.some((orden) => orden.valor === valor) ? (valor as OrdenColecciones) : 'recomendadas';
}

export function textoRango(min: number | null, max: number | null): string {
  if (min !== null && max !== null) return min === max ? `${min} puzzles` : `De ${min} a ${max} puzzles`;
  if (min !== null) return `Desde ${min} puzzles`;
  return `Hasta ${max} puzzles`;
}

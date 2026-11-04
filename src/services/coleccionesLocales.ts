import { dificultadDeRating } from '@/data/dificultades';
import type { Coleccion, Puzzle } from '@/types';
import type { PuzzlePgn } from '@/utils/pgn';

const CLAVE = 'escaque.coleccionesLocales';
export const MAXIMO_PUZZLES_LOCALES = 2000;

interface ColeccionGuardada {
  id: number;
  nombre: string;
  descripcion: string;
  creadaEn: string;
  puzzles: PuzzlePgn[];
}

export class ErrorLocal extends Error {}

function leerTodas(): ColeccionGuardada[] {
  try {
    const datos: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    return Array.isArray(datos) ? (datos as ColeccionGuardada[]) : [];
  } catch {
    return [];
  }
}

function guardarTodas(colecciones: ColeccionGuardada[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(colecciones));
  } catch {
    throw new ErrorLocal('No queda espacio en este navegador. Borra alguna colección local e inténtalo de nuevo.');
  }
}

function idPuzzle(coleccionId: number, indice: number): number {
  return coleccionId * 10000 - indice;
}

function aColeccion(guardada: ColeccionGuardada): Coleccion {
  const { puzzles } = guardada;
  const ratingMedio = puzzles.length ? Math.round(puzzles.reduce((suma, p) => suma + p.rating, 0) / puzzles.length) : 0;
  return {
    id: guardada.id,
    nombre: guardada.nombre,
    descripcion: guardada.descripcion,
    numPuzzles: puzzles.length,
    dificultad: dificultadDeRating(ratingMedio),
    tema: null,
    ratingMedio,
    fenPortada: puzzles[0]?.fen ?? null,
    resueltos: null,
    publica: false,
    oficial: false,
    importada: true,
    autorNombre: null,
    local: true,
  };
}

function buscar(id: number): ColeccionGuardada {
  const encontrada = leerTodas().find((c) => c.id === id);
  if (!encontrada) throw new ErrorLocal('Esta colección ya no está guardada en este navegador.');
  return encontrada;
}

export function esLocal(id: number): boolean {
  return id < 0;
}

export function listarColecciones(): Coleccion[] {
  return leerTodas().map(aColeccion);
}

export function leerColeccion(id: number): Coleccion {
  return aColeccion(buscar(id));
}

export function leerPuzzles(id: number): Puzzle[] {
  return buscar(id).puzzles.map((p, indice) => ({ id: idPuzzle(id, indice), fen: p.fen, solucion: p.solucion, rating: p.rating, temas: [] }));
}

export function guardarColeccion(nombre: string, descripcion: string, puzzles: PuzzlePgn[]): Coleccion {
  if (puzzles.length === 0) throw new ErrorLocal('El fichero no tiene ningún puzzle que se pueda usar.');
  if (puzzles.length > MAXIMO_PUZZLES_LOCALES) throw new ErrorLocal(`Una colección local puede tener como mucho ${MAXIMO_PUZZLES_LOCALES} puzzles.`);
  const todas = leerTodas();
  const id = Math.min(0, ...todas.map((c) => c.id)) - 1;
  const nueva: ColeccionGuardada = { id, nombre, descripcion, creadaEn: new Date().toISOString(), puzzles };
  guardarTodas([nueva, ...todas]);
  return aColeccion(nueva);
}

export function borrarColeccion(id: number) {
  guardarTodas(leerTodas().filter((c) => c.id !== id));
}

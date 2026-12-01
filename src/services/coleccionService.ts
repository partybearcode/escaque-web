import { dificultadDeRating } from '@/data/dificultades';
import type { Coleccion, Dificultad, Pagina, Puzzle } from '@/types';
import { peticion } from './api';
import * as locales from './coleccionesLocales';
import { aNivelApi, type NivelApi } from './usuarioService';

export interface ColeccionApi {
  id: number;
  nombre: string;
  descripcion: string | null;
  publica: boolean;
  oficial: boolean;
  importada: boolean;
  autorNombre: string | null;
  numPuzzles: number;
  resueltos: number | null;
  fenPortada: string | null;
  ratingMedio?: number;
  dificultad?: NivelApi;
  temaPrincipal?: string | null;
}

interface PaginaApi<T> {
  content: T[];
  number: number;
  totalElements: number;
  totalPages: number;
}

interface PuzzleDeColeccionApi {
  puzzleId: number;
  orden: number;
  puzzle: Puzzle;
}

export type OrdenColecciones = 'recomendadas' | 'nombre' | 'recientes';

export interface FiltrosColecciones {
  texto: string;
  tema: string;
  dificultad: Dificultad | '';
  minPuzzles?: number | null;
  maxPuzzles?: number | null;
  orden?: OrdenColecciones;
}

export interface DatosColeccion {
  nombre: string;
  descripcion: string;
  publica: boolean;
}

export function aColeccion(datos: ColeccionApi): Coleccion {
  return {
    id: datos.id,
    nombre: datos.nombre,
    descripcion: datos.descripcion ?? '',
    numPuzzles: datos.numPuzzles,
    dificultad: datos.dificultad ? (datos.dificultad.toLowerCase() as Dificultad) : dificultadDeRating(datos.ratingMedio ?? 0),
    tema: datos.temaPrincipal ?? null,
    ratingMedio: datos.ratingMedio ?? 0,
    fenPortada: datos.fenPortada,
    resueltos: datos.resueltos,
    publica: datos.publica,
    oficial: datos.oficial,
    importada: datos.importada,
    autorNombre: datos.autorNombre,
    local: false,
  };
}

export function aPagina<A, T>(datos: PaginaApi<A>, convertir: (dato: A) => T): Pagina<T> {
  return { contenido: datos.content.map(convertir), pagina: datos.number, totalPaginas: datos.totalPages, total: datos.totalElements };
}

export function parametrosBusqueda(filtros: FiltrosColecciones, pagina = 0, tamano = 12): URLSearchParams {
  const { texto, tema, dificultad, minPuzzles, maxPuzzles, orden } = filtros;
  const parametros = new URLSearchParams({ texto: texto.trim(), tema, page: String(pagina), size: String(tamano) });
  if (dificultad) parametros.set('dificultad', aNivelApi(dificultad));
  if (minPuzzles != null) parametros.set('minPuzzles', String(minPuzzles));
  if (maxPuzzles != null) parametros.set('maxPuzzles', String(maxPuzzles));
  if (orden && orden !== 'recomendadas') parametros.set('orden', orden);
  return parametros;
}

export async function buscarColecciones(filtros: FiltrosColecciones, pagina = 0, tamano = 12): Promise<Pagina<Coleccion>> {
  const parametros = parametrosBusqueda(filtros, pagina, tamano);
  return aPagina(await peticion<PaginaApi<ColeccionApi>>(`/colecciones?${parametros}`), aColeccion);
}

export async function leerColeccion(id: number): Promise<Coleccion> {
  if (locales.esLocal(id)) return locales.leerColeccion(id);
  return aColeccion(await peticion<ColeccionApi>(`/colecciones/${id}`));
}

export async function leerPuzzles(id: number): Promise<Puzzle[]> {
  if (locales.esLocal(id)) return locales.leerPuzzles(id);
  const lista = await peticion<PuzzleDeColeccionApi[]>(`/colecciones/${id}/puzzles`);
  return lista.map(({ puzzle, orden }) => ({ ...puzzle, orden }));
}

export async function misColecciones(pagina = 0, tamano = 12): Promise<Pagina<Coleccion>> {
  return aPagina(await peticion<PaginaApi<ColeccionApi>>(`/colecciones/mias?page=${pagina}&size=${tamano}`), aColeccion);
}

export async function crearColeccion(datos: DatosColeccion): Promise<Coleccion> {
  return aColeccion(await peticion<ColeccionApi>('/colecciones', { metodo: 'POST', cuerpo: datos }));
}

export async function actualizarColeccion(id: number, datos: DatosColeccion): Promise<Coleccion> {
  return aColeccion(await peticion<ColeccionApi>(`/colecciones/${id}`, { metodo: 'PUT', cuerpo: datos }));
}

export async function borrarColeccion(id: number): Promise<void> {
  if (locales.esLocal(id)) return locales.borrarColeccion(id);
  return peticion<void>(`/colecciones/${id}`, { metodo: 'DELETE' });
}

export function anadirPuzzle(coleccionId: number, puzzleId: number): Promise<void> {
  return peticion<void>(`/colecciones/${coleccionId}/puzzles`, { metodo: 'POST', cuerpo: { puzzleId } });
}

export function cambiarOrden(coleccionId: number, puzzleId: number, orden: number): Promise<void> {
  return peticion<void>(`/colecciones/${coleccionId}/puzzles/${puzzleId}`, { metodo: 'PUT', cuerpo: { orden } });
}

export function quitarPuzzle(coleccionId: number, puzzleId: number): Promise<void> {
  return peticion<void>(`/colecciones/${coleccionId}/puzzles/${puzzleId}`, { metodo: 'DELETE' });
}

export interface PuzzleElegido {
  coleccion: Coleccion;
  numero: number;
  fen: string;
}

const SIN_FILTROS: FiltrosColecciones = { texto: '', tema: '', dificultad: '' };

async function elegirPuzzle(coleccion: Coleccion, numero: number): Promise<PuzzleElegido> {
  const puzzles = await leerPuzzles(coleccion.id);
  if (puzzles.length === 0) throw new Error('Esta colección no tiene puzzles.');
  const valido = Math.min(Math.max(1, numero), puzzles.length);
  return { coleccion, numero: valido, fen: puzzles[valido - 1].fen };
}

export async function puzzleDelDia(fecha = new Date()): Promise<PuzzleElegido> {
  const dia = Math.floor(fecha.getTime() / 86400000);
  const { total } = await buscarColecciones(SIN_FILTROS, 0, 1);
  if (total === 0) throw new Error('Todavía no hay colecciones.');
  const { contenido } = await buscarColecciones(SIN_FILTROS, dia % total, 1);
  const coleccion = contenido[0];
  return elegirPuzzle(coleccion, ((dia * 7) % Math.max(1, coleccion.numPuzzles)) + 1);
}

export async function puzzleParaSeguir(
  ultimo: { coleccionId: number; numero: number } | null,
  nivel: Dificultad,
): Promise<PuzzleElegido & { seguir: boolean }> {
  if (ultimo) {
    try {
      return { ...(await elegirPuzzle(await leerColeccion(ultimo.coleccionId), ultimo.numero)), seguir: true };
    } catch {
      return puzzleParaSeguir(null, nivel);
    }
  }
  const { contenido } = await buscarColecciones({ ...SIN_FILTROS, dificultad: nivel }, 0, 1);
  if (contenido.length === 0) throw new Error('Todavía no hay colecciones.');
  return { ...(await elegirPuzzle(contenido[0], 1)), seguir: false };
}

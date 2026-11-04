import type { Coleccion, Pagina } from '@/types';
import type { PuzzlePgn } from '@/utils/pgn';
import { peticion } from './api';
import { aColeccion, aPagina, type ColeccionApi } from './coleccionService';

export const MAXIMO_PUZZLES_POR_COLECCION = 2000;

interface PaginaColeccionesApi {
  content: ColeccionApi[];
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface Importacion {
  nombre: string;
  descripcion: string;
  fuente: string;
  puzzles: PuzzlePgn[];
}

export async function coleccionesImportadas(pagina = 0, tamano = 12): Promise<Pagina<Coleccion>> {
  return aPagina(await peticion<PaginaColeccionesApi>(`/colecciones/importadas?page=${pagina}&size=${tamano}`), aColeccion);
}

export async function importarColeccion(datos: Importacion): Promise<Coleccion> {
  return aColeccion(await peticion<ColeccionApi>('/colecciones/importar', { metodo: 'POST', cuerpo: datos }));
}

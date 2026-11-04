import type { Pagina, Puzzle, Tema } from '@/types';
import { peticion } from './api';
import { aPagina } from './coleccionService';

interface PaginaPuzzlesApi {
  content: Puzzle[];
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface FiltrosPuzzles {
  tema: string;
  ratingMin: number;
  ratingMax: number;
}

let temasGuardados: Promise<Tema[]> | null = null;

export function leerTemas(): Promise<Tema[]> {
  temasGuardados ??= peticion<Tema[]>('/temas').catch((error: unknown) => {
    temasGuardados = null;
    throw error;
  });
  return temasGuardados;
}

export async function buscarPuzzles({ tema, ratingMin, ratingMax }: FiltrosPuzzles, pagina = 0, tamano = 12): Promise<Pagina<Puzzle>> {
  const parametros = new URLSearchParams({ tema, ratingMin: String(ratingMin), ratingMax: String(ratingMax), page: String(pagina), size: String(tamano) });
  return aPagina(await peticion<PaginaPuzzlesApi>(`/puzzles?${parametros}`), (puzzle) => puzzle);
}

import { Chess } from 'chess.js';

export interface PuzzlePgn {
  fen: string;
  solucion: string;
  rating: number;
}

export interface ResultadoPgn {
  puzzles: PuzzlePgn[];
  partidas: number;
  descartadas: string[];
}

const RATING_POR_DEFECTO = 1200;
const LOTE = 200;

function quitarAnidados(texto: string, abre: string, cierra: string): string {
  let resultado = '';
  let profundidad = 0;
  for (const letra of texto) {
    if (letra === abre) profundidad++;
    else if (letra === cierra) profundidad = Math.max(0, profundidad - 1);
    else if (profundidad === 0) resultado += letra;
  }
  return resultado;
}

export function limpiarPartida(partida: string): string {
  const lineas = partida.split('\n');
  const cabeceras = lineas.filter((linea) => linea.trimStart().startsWith('['));
  const jugadas = lineas.filter((linea) => !linea.trimStart().startsWith('[')).join('\n');
  const sinComentarios = quitarAnidados(jugadas.replace(/;[^\n]*/g, ''), '{', '}');
  const lineaPrincipal = quitarAnidados(sinComentarios, '(', ')').replace(/\$\d+/g, '');
  return `${cabeceras.join('\n')}\n\n${lineaPrincipal.trim()}`;
}

export function separarPartidas(texto: string): string[] {
  const limpio = texto.replace(/\r/g, '');
  const inicio = limpio.indexOf('[');
  if (inicio === -1) return [];
  return limpio
    .slice(inicio)
    .split(/\n\s*\n(?=\[)/)
    .map((partida) => partida.trim())
    .filter(Boolean);
}

function ratingDe(cabeceras: Record<string, string>): number {
  const valor = Number(cabeceras.Rating ?? cabeceras.PuzzleRating ?? cabeceras.WhiteElo);
  if (!Number.isFinite(valor) || valor < 400) return RATING_POR_DEFECTO;
  return Math.min(3000, Math.round(valor));
}

export function convertirPartida(partida: string, numero: number): PuzzlePgn | string {
  const juego = new Chess();
  try {
    juego.loadPgn(limpiarPartida(partida));
  } catch {
    return `La partida ${numero} tiene jugadas que no se pueden leer.`;
  }
  const cabeceras = juego.getHeaders();
  if (!cabeceras.FEN) return `La partida ${numero} no tiene posición inicial (etiqueta FEN).`;
  const jugadas = juego.history({ verbose: true });
  if (jugadas.length === 0) return `La partida ${numero} no tiene jugadas.`;
  const solucion = jugadas.map((j) => j.from + j.to + (j.promotion ?? '')).join(' ');
  if (solucion.length > 400) return `La partida ${numero} es demasiado larga para ser un puzzle.`;
  return { fen: cabeceras.FEN, solucion, rating: ratingDe(cabeceras) };
}

export async function leerPgn(texto: string, alAvanzar?: (hechas: number, total: number) => void): Promise<ResultadoPgn> {
  const partidas = separarPartidas(texto);
  const resultado: ResultadoPgn = { puzzles: [], partidas: partidas.length, descartadas: [] };
  const vistos = new Set<string>();
  for (let i = 0; i < partidas.length; i++) {
    const convertida = convertirPartida(partidas[i], i + 1);
    if (typeof convertida === 'string') resultado.descartadas.push(convertida);
    else if (!vistos.has(convertida.fen + convertida.solucion)) {
      vistos.add(convertida.fen + convertida.solucion);
      resultado.puzzles.push(convertida);
    }
    if ((i + 1) % LOTE === 0) {
      alAvanzar?.(i + 1, partidas.length);
      await new Promise((siguiente) => setTimeout(siguiente, 0));
    }
  }
  alAvanzar?.(partidas.length, partidas.length);
  return resultado;
}

export function trocear<T>(lista: T[], tamano: number): T[][] {
  const trozos: T[][] = [];
  for (let i = 0; i < lista.length; i += tamano) trozos.push(lista.slice(i, i + tamano));
  return trozos;
}

import { Chess, type Square } from 'chess.js';

export interface Jugada {
  from: Square;
  to: Square;
  promocion?: string;
}

export type ResultadoJugada = 'ilegal' | 'incorrecta' | 'correcta' | 'resuelto';

export function separarSolucion(solucion: string): string[] {
  return solucion.trim().split(/\s+/);
}

export function uciAJugada(uci: string): Jugada {
  return {
    from: uci.slice(0, 2) as Square,
    to: uci.slice(2, 4) as Square,
    promocion: uci[4],
  };
}

export type Bando = 'white' | 'black';

export function turnoDe(fen: string): Bando {
  return fen.split(' ')[1] === 'b' ? 'black' : 'white';
}

export function textoTurno(bando: Bando): string {
  return bando === 'black' ? 'Juegan negras' : 'Juegan blancas';
}

export function destinosLegales(partida: Chess, casilla: Square): Square[] {
  return partida.moves({ square: casilla, verbose: true }).map((movimiento) => movimiento.to);
}

export function comprobarJugada(partida: Chess, jugada: Jugada, esperada: string, esLaUltima: boolean): ResultadoJugada {
  let hecha;
  try {
    hecha = partida.move({ from: jugada.from, to: jugada.to, promotion: jugada.promocion ?? 'q' });
  } catch {
    return 'ilegal';
  }

  if (partida.isCheckmate()) return 'resuelto';

  const uci = hecha.from + hecha.to + (hecha.promotion ?? '');
  if (uci !== esperada) {
    partida.undo();
    return 'incorrecta';
  }
  return esLaUltima ? 'resuelto' : 'correcta';
}

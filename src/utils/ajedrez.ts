import { Chess, type Move, type Square } from 'chess.js';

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

const NOMBRES_PIEZA: Record<string, string> = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' };
const LETRAS_ESPANOL: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };
const LETRAS_INGLES: Record<string, string> = { R: 'K', D: 'Q', T: 'R', A: 'B', C: 'N' };

export function nombrePieza(tipo: string): string {
  return NOMBRES_PIEZA[tipo] ?? tipo;
}

export function sanEnEspanol(san: string): string {
  return san.replace(/[KQRBN]/g, (letra) => LETRAS_ESPANOL[letra]);
}

export function describirCasilla(partida: Chess, casilla: Square): string {
  const pieza = partida.get(casilla);
  if (!pieza) return `${casilla}, vacía`;
  const femenina = pieza.type === 'q' || pieza.type === 'r';
  const color = pieza.color === 'w' ? (femenina ? 'blanca' : 'blanco') : femenina ? 'negra' : 'negro';
  return `${nombrePieza(pieza.type)} ${color} en ${casilla}`;
}

export function describirJugada(movimiento: Move): string {
  const partes = [`${nombrePieza(movimiento.piece)} de ${movimiento.from} a ${movimiento.to}`];
  if (movimiento.captured) partes.push(`captura ${nombrePieza(movimiento.captured)}`);
  if (movimiento.promotion) partes.push(`corona en ${nombrePieza(movimiento.promotion)}`);
  if (movimiento.san.includes('#')) partes.push('jaque mate');
  else if (movimiento.san.includes('+')) partes.push('jaque');
  return partes.join(', ');
}

export function describirPosicion(partida: Chess): string {
  const bandos = { w: [] as string[], b: [] as string[] };
  for (const fila of partida.board()) {
    for (const casilla of fila) {
      if (casilla) bandos[casilla.color].push(`${nombrePieza(casilla.type)} en ${casilla.square}`);
    }
  }
  return `Blancas: ${bandos.w.join(', ')}. Negras: ${bandos.b.join(', ')}.`;
}

export function leerJugadaEscrita(partida: Chess, texto: string): Jugada | null {
  const limpio = texto.trim().replace(/\s+/g, '');
  const uci = /^([a-h][1-8])-?([a-h][1-8])([qrbn])?$/i.exec(limpio);
  if (uci) return { from: uci[1].toLowerCase() as Square, to: uci[2].toLowerCase() as Square, promocion: uci[3]?.toLowerCase() };
  const san = limpio.replace(/^[RDTAC]/, (letra) => LETRAS_INGLES[letra]).replace(/=([DTAC])/i, (_, letra: string) => `=${LETRAS_INGLES[letra.toUpperCase()]}`);
  const encontrada = partida
    .moves({ verbose: true })
    .find((movimiento) => movimiento.san.replace(/[+#]/g, '') === san.replace(/[+#]/g, '') || movimiento.lan === limpio);
  return encontrada ? { from: encontrada.from, to: encontrada.to, promocion: encontrada.promotion } : null;
}

export function casillaDelRey(partida: Chess): Square | null {
  if (!partida.inCheck()) return null;
  const turno = partida.turn();
  for (const fila of partida.board()) {
    for (const casilla of fila) {
      if (casilla?.type === 'k' && casilla.color === turno) return casilla.square;
    }
  }
  return null;
}

export function esCoronacion(partida: Chess, desde: Square, hasta: Square): boolean {
  return partida.moves({ square: desde, verbose: true }).some((movimiento) => movimiento.to === hasta && Boolean(movimiento.promotion));
}

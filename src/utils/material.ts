import type { Move } from 'chess.js';
import type { Bando } from './ajedrez';

const VALORES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const ORDEN = ['q', 'r', 'b', 'n', 'p'];

export function capturasDe(historial: Move[], bando: Bando): string[] {
  return historial
    .filter((movimiento) => movimiento.color === bando[0] && movimiento.captured)
    .map((movimiento) => movimiento.captured as string)
    .sort((a, b) => ORDEN.indexOf(a) - ORDEN.indexOf(b));
}

export function ventaja(historial: Move[], bando: Bando): number {
  const contrario: Bando = bando === 'white' ? 'black' : 'white';
  const suma = (piezas: string[]) => piezas.reduce((total, pieza) => total + VALORES[pieza], 0);
  return suma(capturasDe(historial, bando)) - suma(capturasDe(historial, contrario));
}

export function textoEvaluacion(puntos: number): string {
  if (Math.abs(puntos) >= 10000) return puntos > 0 ? 'Mate de blancas' : 'Mate de negras';
  const peones = (puntos / 100).toFixed(1).replace('.', ',');
  return puntos > 0 ? `+${peones}` : peones;
}

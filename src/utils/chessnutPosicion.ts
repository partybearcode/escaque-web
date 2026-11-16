import { Chess, type Square } from 'chess.js';
import type { Jugada } from './ajedrez';

const PIEZAS = ['', 'q', 'k', 'b', 'p', 'n', 'R', 'P', 'r', 'B', 'N', 'Q', 'K'];
const COLUMNAS = 'abcdefgh';

export type Tablero = string[];

export function casillaDeIndice(indice: number): Square {
  const fila = 8 - Math.floor(indice / 8);
  const columna = COLUMNAS[7 - (indice % 8)];
  return `${columna}${fila}` as Square;
}

export function leerTablero(datos: DataView | Uint8Array): Tablero | null {
  const bytes = datos instanceof Uint8Array ? datos : new Uint8Array(datos.buffer, datos.byteOffset, datos.byteLength);
  if (bytes.length < 34 || bytes[0] !== 0x01) return null;
  const tablero: Tablero = [];
  for (let indice = 0; indice < 64; indice++) {
    const byte = bytes[2 + Math.floor(indice / 2)];
    const valor = indice % 2 === 0 ? byte & 0x0f : byte >> 4;
    tablero.push(PIEZAS[valor] ?? '');
  }
  return tablero;
}

export function colocacion(tablero: Tablero): string {
  const filas: string[] = [];
  for (let fila = 0; fila < 8; fila++) {
    let texto = '';
    let vacias = 0;
    for (let columna = 7; columna >= 0; columna--) {
      const pieza = tablero[fila * 8 + columna];
      if (!pieza) {
        vacias++;
        continue;
      }
      if (vacias) texto += vacias;
      vacias = 0;
      texto += pieza;
    }
    if (vacias) texto += vacias;
    filas.push(texto);
  }
  return filas.join('/');
}

export function colocacionDeFen(fen: string): string {
  return fen.split(' ')[0];
}

export function buscarJugada(fen: string, tablero: Tablero): Jugada | null {
  const objetivo = colocacion(tablero);
  const partida = new Chess(fen);
  for (const movimiento of partida.moves({ verbose: true })) {
    if (colocacionDeFen(movimiento.after) === objetivo) return { from: movimiento.from, to: movimiento.to, promocion: movimiento.promotion };
  }
  return null;
}

export function ordenLuces(casillas: Square[]): Uint8Array<ArrayBuffer> {
  const orden = new Uint8Array(10);
  orden[0] = 0x0a;
  orden[1] = 0x08;
  casillas.forEach((casilla) => {
    const columna = COLUMNAS.indexOf(casilla[0]);
    const fila = Number(casilla[1]);
    orden[2 + (8 - fila)] |= 0x80 >> columna;
  });
  return orden;
}

export function tableroDeFen(fen: string): Uint8Array {
  const bytes = new Uint8Array(38);
  bytes[0] = 0x01;
  bytes[1] = 0x24;
  const partida = new Chess(fen);
  for (let indice = 0; indice < 64; indice++) {
    const pieza = partida.get(casillaDeIndice(indice));
    const letra = pieza ? (pieza.color === 'w' ? pieza.type.toUpperCase() : pieza.type) : '';
    const valor = letra ? PIEZAS.indexOf(letra) : 0;
    bytes[2 + Math.floor(indice / 2)] |= indice % 2 === 0 ? valor : valor << 4;
  }
  return bytes;
}

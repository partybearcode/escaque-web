import { describe, expect, it } from 'vitest';
import { buscarJugada, casillaDeIndice, colocacion, leerTablero, ordenLuces, tableroDeFen } from './chessnutPosicion';

const INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const BYTES_INICIALES = [0x58, 0x23, 0x31, 0x85, 0x44, 0x44, 0x44, 0x44, ...Array(16).fill(0), 0x77, 0x77, 0x77, 0x77, 0xa6, 0xc9, 0x9b, 0x6a];

describe('chessnutPosicion', () => {
  it('lee la posición inicial que envía el tablero', () => {
    const tablero = leerTablero(new Uint8Array([0x01, 0x24, ...BYTES_INICIALES, 0, 0, 0, 0]));
    expect(tablero && colocacion(tablero)).toBe(INICIAL.split(' ')[0]);
  });

  it('numera las casillas desde h8 hasta a1', () => {
    expect(casillaDeIndice(0)).toBe('h8');
    expect(casillaDeIndice(7)).toBe('a8');
    expect(casillaDeIndice(63)).toBe('a1');
  });

  it('convierte una posición en bytes y vuelve a leerla', () => {
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
    const tablero = leerTablero(tableroDeFen(fen));
    expect(tablero && colocacion(tablero)).toBe(fen.split(' ')[0]);
  });

  it('encuentra la jugada hecha en el tablero físico', () => {
    const despues = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
    const tablero = leerTablero(tableroDeFen(despues));
    expect(tablero && buscarJugada(INICIAL, tablero)).toEqual({ from: 'e2', to: 'e4', promocion: undefined });
  });

  it('no devuelve jugada si las piezas aún se están moviendo', () => {
    const tablero = leerTablero(tableroDeFen(INICIAL));
    tablero![52] = '';
    expect(buscarJugada(INICIAL, tablero!)).toBeNull();
  });

  it('enciende las luces de origen y destino', () => {
    expect(Array.from(ordenLuces(['e2', 'e4']))).toEqual([0x0a, 0x08, 0, 0, 0, 0, 0x08, 0, 0x08, 0]);
  });
});

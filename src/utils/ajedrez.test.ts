import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { comprobarJugada, destinosLegales, separarSolucion, textoTurno, turnoDe, uciAJugada } from './ajedrez';

const MATE_EN_1 = 'rnbqkbnr/ppppp2p/8/5pp1/4P3/2N5/PPPP1PPP/R1BQKBNR w - - 0 1';

describe('ajedrez', () => {
  it('separa la solución en jugadas UCI', () => {
    expect(separarSolucion(' d6h2 f3h2  c7h2 ')).toEqual(['d6h2', 'f3h2', 'c7h2']);
  });

  it('convierte una jugada UCI con promoción', () => {
    expect(uciAJugada('e7e8q')).toEqual({ from: 'e7', to: 'e8', promocion: 'q' });
  });

  it('sabe quién juega', () => {
    expect(turnoDe(MATE_EN_1)).toBe('white');
    expect(turnoDe('8/8/8/8/8/8/8/K6k b - - 0 1')).toBe('black');
  });

  it('escribe el turno para el usuario', () => {
    expect(textoTurno('white')).toBe('Juegan blancas');
    expect(textoTurno('black')).toBe('Juegan negras');
  });

  it('da los destinos legales de una pieza', () => {
    expect(destinosLegales(new Chess(), 'g1').sort()).toEqual(['f3', 'h3']);
  });

  it('acepta la jugada correcta', () => {
    const partida = new Chess(MATE_EN_1);
    expect(comprobarJugada(partida, uciAJugada('d1h5'), 'd1h5', true)).toBe('resuelto');
  });

  it('rechaza una jugada legal pero mala y deja la posición igual', () => {
    const partida = new Chess(MATE_EN_1);
    expect(comprobarJugada(partida, uciAJugada('a2a3'), 'd1h5', true)).toBe('incorrecta');
    expect(partida.fen()).toBe(MATE_EN_1);
  });

  it('detecta una jugada ilegal', () => {
    const partida = new Chess(MATE_EN_1);
    expect(comprobarJugada(partida, uciAJugada('d1d5'), 'd1h5', true)).toBe('ilegal');
  });
});

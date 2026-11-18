import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { comprobarJugada, destinosLegales, fenConPremovimiento, separarSolucion, textoTurno, turnoDe, uciAJugada } from './ajedrez';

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

  it('muestra la jugada anticipada en el tablero sin comprobar el turno', () => {
    const inicial = new Chess().fen();
    expect(new Chess(fenConPremovimiento(inicial, { from: 'g1', to: 'f3' })).get('f3')).toEqual({ type: 'n', color: 'w' });
    const enroque = new Chess(fenConPremovimiento('r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1', { from: 'e1', to: 'g1' }));
    expect(enroque.get('g1')).toEqual({ type: 'k', color: 'w' });
    expect(enroque.get('f1')).toEqual({ type: 'r', color: 'w' });
    expect(new Chess(fenConPremovimiento('8/4P3/8/8/8/2k5/8/K7 b - - 0 1', { from: 'e7', to: 'e8', promocion: 'n' })).get('e8')).toEqual({
      type: 'n',
      color: 'w',
    });
    expect(fenConPremovimiento(inicial, { from: 'e4', to: 'e5' })).toBe(inicial);
  });
});

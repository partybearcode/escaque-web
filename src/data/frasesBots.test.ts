import { describe, expect, it } from 'vitest';
import { fraseDelRival } from './frasesBots';
import { buscarRival } from './rivales';

describe('fraseDelRival', () => {
  it('cada bot habla según su nivel', () => {
    expect(fraseDelRival(buscarRival('maia-600'), 'inicio', () => 0)).toBe('¡Hola! Todavía me estoy aprendiendo los movimientos.');
    expect(fraseDelRival(buscarRival('maia-1200'), 'inicio', () => 0)).toBe('Buena suerte. Yo juego en el club los jueves.');
    expect(fraseDelRival(buscarRival('maia-2400'), 'inicio', () => 0)).toBe('Te espera una partida seria. Concéntrate.');
    expect(fraseDelRival(buscarRival('stockfish-1350'), 'inicio', () => 0)).toBe('Motor listo. Calculando millones de posiciones.');
  });

  it('elige una frase de la lista aunque el azar dé el valor más alto', () => {
    expect(fraseDelRival(buscarRival('maia-1200'), 'tablas', () => 0.999)).toBe('Tablas justas, buena partida.');
  });
});

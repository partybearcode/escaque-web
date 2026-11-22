import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { sonidoDeJugada } from './sonidos';

function ultima(jugadas: string[]) {
  const partida = new Chess();
  jugadas.forEach((jugada) => partida.move(jugada));
  return partida.history({ verbose: true }).at(-1)!;
}

describe('sonidoDeJugada', () => {
  it('distingue mover, capturar, enrocar y jaque', () => {
    expect(sonidoDeJugada(ultima(['e4']))).toBe('mover');
    expect(sonidoDeJugada(ultima(['e4', 'd5', 'exd5']))).toBe('capturar');
    expect(sonidoDeJugada(ultima(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'O-O']))).toBe('enrocar');
    expect(sonidoDeJugada(ultima(['e4', 'f5', 'Qh5+']))).toBe('jaque');
  });
});

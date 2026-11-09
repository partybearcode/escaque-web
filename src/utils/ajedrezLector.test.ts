import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { casillaDelRey, describirCasilla, describirJugada, describirPosicion, esCoronacion, leerJugadaEscrita, sanEnEspanol } from './ajedrez';

const MATE_EN_1 = 'rnbqkbnr/ppppp2p/8/5pp1/4P3/2N5/PPPP1PPP/R1BQKBNR w - - 0 1';

describe('lector del tablero', () => {
  it('pasa la notación a letras en español', () => {
    expect(sanEnEspanol('Qh5#')).toBe('Dh5#');
    expect(sanEnEspanol('Nxe5')).toBe('Cxe5');
    expect(sanEnEspanol('O-O')).toBe('O-O');
    expect(sanEnEspanol('e8=Q+')).toBe('e8=D+');
  });

  it('describe una casilla con pieza y una vacía', () => {
    const partida = new Chess(MATE_EN_1);
    expect(describirCasilla(partida, 'd1')).toBe('dama blanca en d1');
    expect(describirCasilla(partida, 'e5')).toBe('e5, vacía');
    expect(describirCasilla(partida, 'g8')).toBe('caballo negro en g8');
  });

  it('describe la jugada con captura y mate', () => {
    const partida = new Chess(MATE_EN_1);
    expect(describirJugada(partida.move('Qh5'))).toBe('dama de d1 a h5, jaque mate');
    const otra = new Chess('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1');
    expect(describirJugada(otra.move('exd5'))).toBe('peón de e4 a d5, captura peón');
  });

  it('describe la posición por bandos', () => {
    expect(describirPosicion(new Chess('4k3/8/8/8/8/8/8/4K2R w - - 0 1'))).toBe('Blancas: rey en e1, torre en h1. Negras: rey en e8.');
  });

  it('entiende la jugada escrita en español o con casillas', () => {
    const partida = new Chess(MATE_EN_1);
    expect(leerJugadaEscrita(partida, 'Dh5')).toEqual({ from: 'd1', to: 'h5', promocion: undefined });
    expect(leerJugadaEscrita(partida, 'd1h5')).toEqual({ from: 'd1', to: 'h5', promocion: undefined });
    expect(leerJugadaEscrita(partida, 'Cf3')).toEqual({ from: 'g1', to: 'f3', promocion: undefined });
    expect(leerJugadaEscrita(partida, 'Dh7')).toBeNull();
    expect(leerJugadaEscrita(partida, 'hola')).toBeNull();
  });

  it('encuentra el rey en jaque y las coronaciones', () => {
    const jaque = new Chess('4k3/8/8/8/8/8/8/4K2R w - - 0 1');
    expect(casillaDelRey(jaque)).toBeNull();
    jaque.move('Rh8+');
    expect(casillaDelRey(jaque)).toBe('e8');
    const coronar = new Chess('8/4P2k/8/8/8/8/8/4K3 w - - 0 1');
    expect(esCoronacion(coronar, 'e7', 'e8')).toBe(true);
    expect(esCoronacion(coronar, 'e1', 'e2')).toBe(false);
  });
});

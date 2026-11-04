import { describe, expect, it } from 'vitest';
import { convertirPartida, leerPgn, limpiarPartida, separarPartidas, trocear } from './pgn';

const MATE = `[Event "Mate en 1"]
[FEN "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1"]
[Rating "900"]

1. Rd8# {mate en la última fila} 1-0`;

const OTRA = `[Event "Promoción"]
[FEN "8/P7/8/8/8/8/8/k6K w - - 0 1"]

1. a8=Q+ (1. a8=R) 1-0`;

describe('lector de PGN', () => {
  it('separa las partidas de un fichero', () => {
    expect(separarPartidas(`${MATE}\n\n${OTRA}\n`)).toHaveLength(2);
    expect(separarPartidas('sin partidas')).toEqual([]);
  });

  it('quita comentarios, variantes y valoraciones de las jugadas', () => {
    const limpia = limpiarPartida('[FEN "x"]\n\n1. e4 {bien} $1 (1. d4 (1. c4)) e5 ; fin');
    expect(limpia).toContain('[FEN "x"]');
    expect(limpia.split('\n\n')[1].replace(/\s+/g, ' ')).toBe('1. e4 e5');
  });

  it('convierte una partida en un puzzle con jugadas UCI y su rating', () => {
    expect(convertirPartida(MATE, 1)).toEqual({
      fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
      solucion: 'd1d8',
      rating: 900,
    });
    expect(convertirPartida(OTRA, 2)).toMatchObject({
      solucion: 'a7a8q',
      rating: 1200,
    });
  });

  it('explica por qué descarta una partida', () => {
    expect(convertirPartida('[Event "Sin FEN"]\n\n1. e4 e5', 3)).toBe('La partida 3 no tiene posición inicial (etiqueta FEN).');
    expect(convertirPartida('[FEN "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1"]\n\n1. Rd9', 4)).toBe('La partida 4 tiene jugadas que no se pueden leer.');
  });

  it('lee el fichero entero sin repetir puzzles', async () => {
    const resultado = await leerPgn([MATE, MATE, OTRA, '[Event "Mal"]\n\n1. e4'].join('\n\n'));
    expect(resultado.partidas).toBe(4);
    expect(resultado.puzzles).toHaveLength(2);
    expect(resultado.descartadas).toHaveLength(1);
  });

  it('reparte una lista en trozos', () => {
    expect(trocear([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });
});

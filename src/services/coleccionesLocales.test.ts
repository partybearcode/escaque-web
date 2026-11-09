import { afterEach, describe, expect, it } from 'vitest';
import { borrarColeccion, ErrorLocal, guardarColeccion, leerPuzzles, listarColecciones, MAXIMO_PUZZLES_LOCALES } from './coleccionesLocales';

const puzzle = {
  fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
  solucion: 'd1d8',
  rating: 1400,
};

describe('colecciones guardadas en el navegador', () => {
  afterEach(() => localStorage.clear());

  it('guarda una colección con id negativo y la marca como local', () => {
    const coleccion = guardarColeccion('Mis finales', '', [puzzle, puzzle]);
    expect(coleccion).toMatchObject({
      id: -1,
      numPuzzles: 2,
      local: true,
      dificultad: 'dificil',
      fenPortada: puzzle.fen,
    });
    expect(guardarColeccion('Otra', '', [puzzle]).id).toBe(-2);
    expect(listarColecciones().map((c) => c.nombre)).toEqual(['Otra', 'Mis finales']);
  });

  it('da a cada puzzle un id propio', () => {
    const { id } = guardarColeccion('Mis finales', '', [puzzle, puzzle]);
    expect(leerPuzzles(id).map((p) => p.id)).toEqual([-10000, -10001]);
  });

  it('borra solo la colección elegida', () => {
    const primera = guardarColeccion('Primera', '', [puzzle]);
    guardarColeccion('Segunda', '', [puzzle]);
    borrarColeccion(primera.id);
    expect(listarColecciones().map((c) => c.nombre)).toEqual(['Segunda']);
    expect(() => leerPuzzles(primera.id)).toThrow(ErrorLocal);
  });

  it('no guarda colecciones vacías ni demasiado grandes', () => {
    expect(() => guardarColeccion('Vacía', '', [])).toThrow(ErrorLocal);
    expect(() => guardarColeccion('Enorme', '', Array(MAXIMO_PUZZLES_LOCALES + 1).fill(puzzle))).toThrow(ErrorLocal);
  });
});

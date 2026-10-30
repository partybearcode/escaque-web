import { beforeEach, describe, expect, it } from 'vitest';
import type { Coleccion } from '@/types';
import { borrarProgreso, guardarUltimo, leerProgreso, marcarResuelto, progresoColeccion } from './progreso';

const COLECCION: Coleccion = {
  id: 7,
  nombre: 'Prueba',
  descripcion: '',
  tema: 'mate_en_1',
  dificultad: 'facil',
  numPuzzles: 4,
  puzzles: Array.from({ length: 4 }, () => ({ fen: '8/8/8/8/8/8/8/K6k w - - 0 1', solucion: 'a1a2' })),
};

describe('progreso', () => {
  beforeEach(() => localStorage.clear());

  it('empieza vacío', () => {
    expect(leerProgreso()).toEqual({ resueltos: [], ultimo: null });
  });

  it('guarda el último puzzle abierto', () => {
    guardarUltimo(7, 3);
    expect(leerProgreso().ultimo).toEqual({ coleccionId: 7, numero: 3 });
  });

  it('no repite un puzzle ya resuelto y calcula el porcentaje', () => {
    marcarResuelto(7, 1);
    marcarResuelto(7, 1);
    marcarResuelto(7, 2);
    expect(progresoColeccion(COLECCION)).toEqual({ hechos: 2, total: 4, porcentaje: 50 });
  });

  it('borra todo el progreso', () => {
    marcarResuelto(7, 1);
    borrarProgreso();
    expect(progresoColeccion(COLECCION).hechos).toBe(0);
  });
});

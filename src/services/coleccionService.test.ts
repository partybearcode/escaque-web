import { describe, expect, it } from 'vitest';
import { aColeccion, type ColeccionApi } from './coleccionService';

const base: ColeccionApi = {
  id: 3,
  nombre: 'Táctica 1, unidad 3',
  descripcion: null,
  publica: true,
  oficial: true,
  importada: false,
  autorNombre: null,
  numPuzzles: 60,
  resueltos: null,
  fenPortada: null,
};

describe('aColeccion', () => {
  it('usa la dificultad y el tema que manda el servidor', () => {
    expect(aColeccion({ ...base, ratingMedio: 1400, dificultad: 'DIFICIL', temaPrincipal: 'mate_en_2' })).toMatchObject({
      dificultad: 'dificil',
      tema: 'mate_en_2',
      ratingMedio: 1400,
      descripcion: '',
    });
  });

  it('acepta un backend antiguo que no manda dificultad ni tema', () => {
    expect(aColeccion(base)).toMatchObject({ dificultad: 'facil', tema: null, ratingMedio: 0 });
    expect(aColeccion({ ...base, ratingMedio: 1300 }).dificultad).toBe('media');
  });
});

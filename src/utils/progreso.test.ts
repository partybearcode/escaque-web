import { beforeEach, describe, expect, it } from 'vitest';
import type { Coleccion } from '@/types';
import { borrarProgreso, guardarUltimo, leerProgreso, marcarResuelto, progresoColeccion, totalResueltos } from './progreso';

const COLECCION: Coleccion = {
  id: 7,
  nombre: 'Prueba',
  descripcion: '',
  numPuzzles: 4,
  dificultad: 'facil',
  tema: 'mate_en_1',
  ratingMedio: 1000,
  fenPortada: null,
  resueltos: null,
  publica: true,
  oficial: true,
  importada: false,
  autorNombre: null,
  local: false,
};

describe('progreso', () => {
  beforeEach(() => localStorage.clear());

  it('empieza vacío y no falla con datos de la versión anterior', () => {
    expect(leerProgreso()).toEqual({ resueltos: {}, ultimo: null });
    localStorage.setItem('escaque.progreso', JSON.stringify({ resueltos: ['1-1'] }));
    expect(leerProgreso().resueltos).toEqual({});
  });

  it('guarda el último puzzle abierto', () => {
    guardarUltimo(7, 3);
    expect(leerProgreso().ultimo).toEqual({ coleccionId: 7, numero: 3 });
  });

  it('no repite un puzzle ya resuelto y calcula el porcentaje', () => {
    marcarResuelto(7, 11);
    marcarResuelto(7, 11);
    marcarResuelto(7, 12);
    expect(progresoColeccion(COLECCION)).toEqual({ hechos: 2, total: 4, porcentaje: 50 });
    expect(totalResueltos()).toBe(2);
  });

  it('con sesión usa los resueltos que manda el servidor', () => {
    marcarResuelto(7, 11);
    expect(progresoColeccion({ ...COLECCION, resueltos: 3 }).hechos).toBe(3);
  });

  it('borra todo el progreso', () => {
    marcarResuelto(7, 11);
    borrarProgreso();
    expect(progresoColeccion(COLECCION).hechos).toBe(0);
  });
});

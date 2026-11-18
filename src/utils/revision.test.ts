import { describe, expect, it } from 'vitest';
import { calificar, contarCalificaciones, precisionMedia, probabilidadDeGanar } from './revision';

describe('revision', () => {
  it('convierte la ventaja en probabilidad de ganar', () => {
    expect(probabilidadDeGanar(0)).toBe(50);
    expect(probabilidadDeGanar(10000)).toBeGreaterThan(99);
    expect(probabilidadDeGanar(-10000)).toBeLessThan(1);
  });

  it('califica la jugada según lo que se pierde', () => {
    expect(calificar(30, 25)).toBe('mejor');
    expect(calificar(30, -10)).toBe('buena');
    expect(calificar(30, -60)).toBe('imprecision');
    expect(calificar(30, -150)).toBe('error');
    expect(calificar(30, -400)).toBe('grave');
  });

  it('no castiga a quien sigue ganando de sobra', () => {
    expect(calificar(10000, 9000)).toBe('mejor');
  });

  it('calcula la precisión de la partida', () => {
    expect(precisionMedia([])).toBeNull();
    expect(precisionMedia([0, 0, 0])).toBe(100);
    expect(precisionMedia([0, 20])).toBe(70);
    expect(precisionMedia([60])).toBe(4);
  });

  it('cuenta las jugadas de cada tipo', () => {
    expect(contarCalificaciones(['mejor', 'mejor', 'grave'])).toEqual({ mejor: 2, buena: 0, imprecision: 0, error: 0, grave: 1 });
  });
});

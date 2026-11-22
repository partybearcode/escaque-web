import { describe, expect, it } from 'vitest';
import { ordenDe, rangoValido, textoRango, validarBusqueda, validarRango } from './filtrosBusqueda';

describe('validarBusqueda', () => {
  it('acepta una búsqueda vacía o normal', () => {
    expect(validarBusqueda('')).toBeUndefined();
    expect(validarBusqueda('Táctica 1, unidad 3')).toBeUndefined();
  });

  it('pide al menos dos caracteres y rechaza símbolos raros', () => {
    expect(validarBusqueda('a')).toMatch(/al menos 2/);
    expect(validarBusqueda('mate<script>')).toMatch(/Usa solo/);
  });
});

describe('validarRango', () => {
  it('acepta campos vacíos y números en el rango', () => {
    expect(validarRango('', '')).toEqual({ min: undefined, max: undefined });
    expect(validarRango('10', '50')).toEqual({ min: undefined, max: undefined });
  });

  it('marca números no enteros, fuera de rango o un máximo menor que el mínimo', () => {
    expect(validarRango('2.5', '').min).toMatch(/entero/);
    expect(validarRango('', '20000').max).toMatch(/10000/);
    expect(validarRango('60', '10').max).toMatch(/menor que el mínimo/);
  });
});

describe('lectura de la dirección', () => {
  it('ignora un rango o un orden que no son válidos', () => {
    expect(rangoValido('80', '5')).toEqual({ min: null, max: null });
    expect(rangoValido('5', null)).toEqual({ min: 5, max: null });
    expect(ordenDe('cualquiera')).toBe('recomendadas');
    expect(ordenDe('nombre')).toBe('nombre');
  });

  it('describe el rango para el filtro activo', () => {
    expect(textoRango(10, 50)).toBe('De 10 a 50 puzzles');
    expect(textoRango(null, 30)).toBe('Hasta 30 puzzles');
  });
});

import { describe, expect, it } from 'vitest';
import { validarLogro, type ValoresLogro } from './validarLogro';

const valido: ValoresLogro = {
  codigo: 'RESUELTOS_100',
  nombre: 'Centenario',
  descripcion: 'Resuelve 100 puzzles',
  tipo: 'RESUELTOS',
  umbral: '100',
  xpRecompensa: '200',
};

describe('validarLogro', () => {
  it('acepta un logro bien rellenado', () => {
    expect(validarLogro(valido)).toEqual({});
  });

  it('pide un código en mayúsculas, números o guion bajo', () => {
    expect(validarLogro({ ...valido, codigo: 'ab' }).codigo).toBeDefined();
    expect(validarLogro({ ...valido, codigo: 'RACHA 7' }).codigo).toBeDefined();
    expect(validarLogro({ ...valido, codigo: 'A'.repeat(31) }).codigo).toBeDefined();
  });

  it('pide nombre y descripción sin pasarse de largo', () => {
    expect(validarLogro({ ...valido, nombre: '   ' }).nombre).toBe('Escribe el nombre del logro');
    expect(validarLogro({ ...valido, nombre: 'x'.repeat(51) }).nombre).toBe('Como mucho 50 caracteres');
    expect(validarLogro({ ...valido, descripcion: 'x'.repeat(256) }).descripcion).toBe('Como mucho 255 caracteres');
  });

  it('limita el umbral y la experiencia a números enteros en su rango', () => {
    expect(validarLogro({ ...valido, umbral: '0' }).umbral).toBeDefined();
    expect(validarLogro({ ...valido, umbral: '2.5' }).umbral).toBeDefined();
    expect(validarLogro({ ...valido, xpRecompensa: '0' }).xpRecompensa).toBeUndefined();
    expect(validarLogro({ ...valido, xpRecompensa: '10001' }).xpRecompensa).toBeDefined();
    expect(validarLogro({ ...valido, xpRecompensa: '' }).xpRecompensa).toBe('Este campo es obligatorio');
  });
});

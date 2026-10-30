import { describe, expect, it } from 'vitest';
import { COLECCIONES } from '@/data/colecciones';
import { filtrarColecciones } from './filtrarColecciones';

describe('filtro de colecciones', () => {
  it('sin filtros devuelve todas', () => {
    expect(filtrarColecciones(COLECCIONES, { texto: '', tema: '', dificultad: '' })).toHaveLength(COLECCIONES.length);
  });

  it('busca sin tener en cuenta tildes ni mayúsculas', () => {
    const resultado = filtrarColecciones(COLECCIONES, { texto: 'ULTIMA FILA', tema: '', dificultad: '' });
    expect(resultado.map((c) => c.nombre)).toEqual(['Mate del pasillo']);
  });

  it('combina tema y dificultad', () => {
    const resultado = filtrarColecciones(COLECCIONES, { texto: '', tema: 'mate_en_1', dificultad: 'facil' });
    expect(resultado.every((c) => c.tema === 'mate_en_1' && c.dificultad === 'facil')).toBe(true);
    expect(resultado.length).toBeGreaterThan(0);
  });

  it('devuelve una lista vacía si nada coincide', () => {
    expect(filtrarColecciones(COLECCIONES, { texto: 'xyz', tema: '', dificultad: '' })).toEqual([]);
  });
});

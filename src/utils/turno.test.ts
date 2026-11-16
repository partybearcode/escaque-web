import { describe, expect, it } from 'vitest';
import { fenValida, POSICION_INICIAL, turnoDe } from './turno';

describe('fenValida', () => {
  it('acepta posiciones bien escritas y completa los campos que faltan', () => {
    expect(fenValida(POSICION_INICIAL)).toBe(POSICION_INICIAL);
    expect(fenValida('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w')).toBe('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1');
  });

  it('rechaza filas incompletas, reyes de más o un turno raro', () => {
    expect(fenValida('8/8/8/8/8/8/8/8 w - - 0 1')).toBeNull();
    expect(fenValida('6k1/5ppp/8/8/8/8/5PPP/3R2K w - - 0 1')).toBeNull();
    expect(fenValida('6k1/5ppp/8/8/8/8/5PPP/3R2K1 x - - 0 1')).toBeNull();
    expect(fenValida('hola')).toBeNull();
  });

  it('sabe a quién le toca', () => {
    expect(turnoDe('6k1/8/8/8/8/8/8/6K1 b - - 0 1')).toBe('black');
  });
});

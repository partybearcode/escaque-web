import { describe, expect, it } from 'vitest';
import { formatoTiempo } from './tiempo';

describe('formatoTiempo', () => {
  it('muestra minutos y segundos con dos cifras', () => {
    expect(formatoTiempo(0)).toBe('00:00');
    expect(formatoTiempo(9)).toBe('00:09');
    expect(formatoTiempo(754)).toBe('12:34');
  });
});

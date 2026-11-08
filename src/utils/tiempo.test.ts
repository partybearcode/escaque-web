import { describe, expect, it } from 'vitest';
import { formatoTiempo, textoDias } from './tiempo';

describe('formatoTiempo', () => {
  it('muestra minutos y segundos con dos cifras', () => {
    expect(formatoTiempo(0)).toBe('00:00');
    expect(formatoTiempo(9)).toBe('00:09');
    expect(formatoTiempo(754)).toBe('12:34');
  });
});

describe('textoDias', () => {
  it('usa el singular solo para un día', () => {
    expect(textoDias(1)).toBe('1 día');
    expect(textoDias(0)).toBe('0 días');
    expect(textoDias(12)).toBe('12 días');
  });
});

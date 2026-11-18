import { describe, expect, it } from 'vitest';
import { nombreDeApertura } from './aperturas';

describe('aperturas', () => {
  it('no nombra nada antes de la primera jugada', () => {
    expect(nombreDeApertura([])).toBeNull();
    expect(nombreDeApertura(['a3'])).toBeNull();
  });

  it('elige la línea más larga que coincide', () => {
    expect(nombreDeApertura(['e4', 'e5', 'Nf3', 'Nc6'])).toBe('Apertura de caballo de rey');
    expect(nombreDeApertura(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6'])).toBe('Giuoco piano');
    expect(nombreDeApertura(['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5'])).toBe('Defensa Grünfeld');
  });

  it('ignora los signos de jaque', () => {
    expect(nombreDeApertura(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Bxc6', 'dxc6', 'Nxe5', 'Qd4', 'Nf3', 'Qxe4+'])).toBe('Apertura española');
  });
});

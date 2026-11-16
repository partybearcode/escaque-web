import { describe, expect, it } from 'vitest';
import { buscarRival, ELO_MAXIMO, RIVALES, RIVAL_INICIAL, textoElo } from './rivales';

describe('rivales', () => {
  it('están ordenados por ELO de menor a mayor', () => {
    const elos = RIVALES.map((rival) => rival.elo);
    expect(elos).toEqual([...elos].sort((a, b) => a - b));
  });

  it('cada rival tiene un retrato con su identificador', () => {
    RIVALES.forEach((rival) => expect(rival.retrato).toBe(`/bots/${rival.id}.svg`));
  });

  it('devuelve el rival inicial si el identificador no existe', () => {
    expect(buscarRival('nadie').id).toBe(RIVAL_INICIAL);
    expect(buscarRival(null).id).toBe(RIVAL_INICIAL);
  });

  it('no enseña un número para el nivel máximo', () => {
    const maximo = RIVALES.find((rival) => rival.elo === ELO_MAXIMO)!;
    expect(textoElo(maximo)).toBe('Más de 3000');
  });
});

export type TipoMotor = 'stockfish';

export interface Rival {
  id: string;
  nombre: string;
  motor: TipoMotor;
  elo: number;
  descripcion: string;
}

export const ELO_MAXIMO = 3190;

const NIVELES_STOCKFISH: [number, string][] = [
  [1350, 'Nivel 1'],
  [1600, 'Nivel 2'],
  [1900, 'Nivel 3'],
  [2200, 'Nivel 4'],
  [2500, 'Nivel 5'],
  [2800, 'Nivel 6'],
  [ELO_MAXIMO, 'Nivel máximo'],
];

export const RIVALES: Rival[] = NIVELES_STOCKFISH.map(([elo, nombre]) => ({
  id: `stockfish-${elo}`,
  nombre: `Stockfish ${nombre.toLowerCase()}`,
  motor: 'stockfish' as const,
  elo,
  descripcion: elo === ELO_MAXIMO ? 'Toda la fuerza del motor, sin límite.' : 'Motor limitado a este ELO. Juega preciso pero comete imprecisiones.',
}));

export const RIVAL_INICIAL = 'stockfish-1350';

export function buscarRival(id: string | null): Rival {
  return RIVALES.find((rival) => rival.id === id) ?? RIVALES.find((rival) => rival.id === RIVAL_INICIAL)!;
}

export function textoElo(rival: Rival): string {
  return rival.elo === ELO_MAXIMO ? 'Más de 3000' : String(rival.elo);
}

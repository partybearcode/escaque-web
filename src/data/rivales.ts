export type TipoMotor = 'maia' | 'stockfish';

export interface Rival {
  id: string;
  nombre: string;
  motor: TipoMotor;
  elo: number;
  descripcion: string;
  retrato: string;
}

export const ELO_MAXIMO = 3190;

const BOTS_MAIA: [number, string, string][] = [
  [600, 'Lucía', 'Acaba de aprender a mover las piezas.'],
  [800, 'Mateo', 'Conoce las reglas y a veces deja piezas colgando.'],
  [1000, 'Carmen', 'Ataca sin pensar mucho en la defensa.'],
  [1200, 'Diego', 'Juega a menudo en el club del barrio.'],
  [1400, 'Sofía', 'Ve las tácticas sencillas de dos jugadas.'],
  [1600, 'Álvaro', 'Jugador de torneo con buenas aperturas.'],
  [1800, 'Elena', 'Calcula bien y aprovecha tus errores.'],
  [2000, 'Javier', 'Experto con un plan claro en cada partida.'],
  [2200, 'Marta', 'Candidata a maestra, muy sólida.'],
  [2400, 'Andrés', 'Juega como un maestro internacional.'],
];

const NIVELES_STOCKFISH: [number, string][] = [
  [1350, 'Nivel 1'],
  [1600, 'Nivel 2'],
  [1900, 'Nivel 3'],
  [2200, 'Nivel 4'],
  [2500, 'Nivel 5'],
  [2800, 'Nivel 6'],
  [ELO_MAXIMO, 'Nivel máximo'],
];

export const RIVALES: Rival[] = [
  ...BOTS_MAIA.map(([elo, nombre, descripcion]) => ({
    id: `maia-${elo}`,
    nombre,
    motor: 'maia' as const,
    elo,
    descripcion,
    retrato: `/bots/maia-${elo}.svg`,
  })),
  ...NIVELES_STOCKFISH.map(([elo, nombre]) => ({
    id: `stockfish-${elo}`,
    nombre: `Stockfish ${nombre.toLowerCase()}`,
    motor: 'stockfish' as const,
    elo,
    descripcion: elo === ELO_MAXIMO ? 'Toda la fuerza del motor, sin límite.' : 'Motor limitado a este ELO. Juega preciso pero comete imprecisiones.',
    retrato: `/bots/stockfish-${elo}.svg`,
  })),
].sort((a, b) => a.elo - b.elo);

export const RIVAL_INICIAL = 'maia-1200';

export function buscarRival(id: string | null): Rival {
  return RIVALES.find((rival) => rival.id === id) ?? RIVALES.find((rival) => rival.id === RIVAL_INICIAL)!;
}

export function textoElo(rival: Rival): string {
  return rival.elo === ELO_MAXIMO ? 'Más de 3000' : String(rival.elo);
}

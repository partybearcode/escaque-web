import type { ComponentProps } from 'react';
import type { Chessboard } from 'react-chessboard';

export type JuegoPiezas = 'clasicas' | 'merida' | 'chessnut' | 'fantasy' | 'celtic';
type PiezasTablero = NonNullable<ComponentProps<typeof Chessboard>['customPieces']>;

interface DatosJuego {
  nombre: string;
  autor: string;
  licencia: string;
}

export const JUEGOS_PIEZAS: Record<JuegoPiezas, DatosJuego> = {
  clasicas: { nombre: 'Clásicas', autor: 'react-chessboard', licencia: 'MIT' },
  merida: { nombre: 'Mérida', autor: 'Armando Hernández Marroquín', licencia: 'GPLv2+' },
  chessnut: { nombre: 'Chessnut', autor: 'Alexis Luengas', licencia: 'Apache 2.0' },
  fantasy: { nombre: 'Fantasía', autor: 'Maurizio Monge', licencia: 'MIT' },
  celtic: { nombre: 'Celta', autor: 'Maurizio Monge', licencia: 'MIT' },
};

const PIEZAS = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'] as const;
const guardadas = new Map<JuegoPiezas, PiezasTablero>();

export function muestraPiezas(juego: JuegoPiezas): string {
  return juego === 'clasicas' ? '/piezas/caballo.svg' : `/piezas/${juego}/wN.svg`;
}

export function piezasDelJuego(juego: JuegoPiezas): PiezasTablero | undefined {
  if (juego === 'clasicas' || !JUEGOS_PIEZAS[juego]) return undefined;
  const yaHechas = guardadas.get(juego);
  if (yaHechas) return yaHechas;
  const piezas: PiezasTablero = {};
  for (const pieza of PIEZAS) {
    piezas[pieza] = ({ squareWidth }) => <img src={`/piezas/${juego}/${pieza}.svg`} alt="" width={squareWidth} height={squareWidth} draggable={false} />;
  }
  guardadas.set(juego, piezas);
  return piezas;
}

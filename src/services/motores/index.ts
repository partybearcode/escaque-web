import type { Rival } from '@/data/rivales';
import { MotorMaia } from './maia';
import { MotorStockfish, type Analisis } from './stockfish';

let stockfish: MotorStockfish | null = null;
let analizador: MotorStockfish | null = null;
let maia: MotorMaia | null = null;

function motorStockfish(): MotorStockfish {
  stockfish ??= new MotorStockfish();
  return stockfish;
}

function motorMaia(): MotorMaia {
  maia ??= new MotorMaia();
  return maia;
}

export function prepararRival(rival: Rival, alProgreso?: (parte: number) => void): Promise<void> {
  return rival.motor === 'maia' ? motorMaia().cargar(alProgreso) : motorStockfish().arrancar();
}

export async function jugadaDelRival(rival: Rival, fen: string, posicionesPrevias: string[], eloJugador: number): Promise<string> {
  if (rival.motor === 'maia') return (await motorMaia().jugar(fen, rival.elo, eloJugador, posicionesPrevias)).uci;
  return (await motorStockfish().buscar(fen, { elo: rival.elo, milisegundos: rival.elo >= 2800 ? 1500 : 600 })).mejor;
}

export function analizar(fen: string, milisegundos = 700): Promise<Analisis> {
  analizador ??= new MotorStockfish();
  return analizador.buscar(fen, { milisegundos });
}

export type { Analisis };

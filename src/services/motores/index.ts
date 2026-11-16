import type { Rival } from '@/data/rivales';
import { MotorStockfish, type Analisis } from './stockfish';

let stockfish: MotorStockfish | null = null;
let analizador: MotorStockfish | null = null;

function motorStockfish(): MotorStockfish {
  stockfish ??= new MotorStockfish();
  return stockfish;
}

export function prepararRival(): Promise<void> {
  return motorStockfish().arrancar();
}

export async function jugadaDelRival(rival: Rival, fen: string): Promise<string> {
  return (await motorStockfish().buscar(fen, { elo: rival.elo, milisegundos: rival.elo >= 2800 ? 1500 : 600 })).mejor;
}

export function analizar(fen: string, milisegundos = 700): Promise<Analisis> {
  analizador ??= new MotorStockfish();
  return analizador.buscar(fen, { milisegundos });
}

export type { Analisis };

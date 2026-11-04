import { peticion } from './api';
import type { Logro } from './usuarioService';

export interface Intento {
  puzzleId: number;
  resuelto: boolean;
  fallos: number;
  pistas: number;
  segundos: number;
}

export interface ResultadoIntento {
  resuelto: boolean;
  xpGanada: number;
  ratingAntes: number;
  ratingDespues: number;
  rachaActual: number;
  logrosNuevos: Logro[];
}

export function enviarIntento(intento: Intento): Promise<ResultadoIntento> {
  return peticion<ResultadoIntento>('/intentos', { metodo: 'POST', cuerpo: intento });
}

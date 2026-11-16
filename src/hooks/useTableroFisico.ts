import { useEffect, useRef, useSyncExternalStore } from 'react';
import { chessnut } from '@/services/chessnut';
import { buscarJugada, colocacion, colocacionDeFen } from '@/utils/chessnutPosicion';
import type { Jugada } from '@/utils/ajedrez';
import type { Square } from 'chess.js';

interface OpcionesTableroFisico {
  fen: string;
  activo: boolean;
  ultimaDelRival: { from: Square; to: Square } | null;
  alJugar(jugada: Jugada): void;
}

export function useChessnut() {
  return useSyncExternalStore(chessnut.suscribirse, chessnut.datos, chessnut.datos);
}

export function useTableroFisico({ fen, activo, ultimaDelRival, alJugar }: OpcionesTableroFisico) {
  const { estado, tablero } = useChessnut();
  const alJugarActual = useRef(alJugar);
  const conectado = estado === 'conectado';

  useEffect(() => {
    alJugarActual.current = alJugar;
  });

  useEffect(() => {
    if (!conectado || !tablero || !activo) return;
    if (colocacion(tablero) === colocacionDeFen(fen)) return;
    const jugada = buscarJugada(fen, tablero);
    if (jugada) alJugarActual.current(jugada);
  }, [conectado, tablero, fen, activo]);

  useEffect(() => {
    if (!conectado) return;
    void chessnut.encender(ultimaDelRival ? [ultimaDelRival.from, ultimaDelRival.to] : []);
  }, [conectado, ultimaDelRival]);

  const sincronizado = !conectado || !tablero || colocacion(tablero) === colocacionDeFen(fen);
  return { conectado, sincronizado };
}

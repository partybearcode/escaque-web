import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import type { usePuzzle } from '@/hooks/usePuzzle';
import { enviarIntento, type ResultadoIntento } from '@/services/intentoService';
import type { Puzzle } from '@/types';

export type EnvioIntento =
  | { estado: 'jugando' | 'sinCuenta' | 'local' | 'enviando' }
  | { estado: 'guardado'; resultado: ResultadoIntento }
  | { estado: 'error'; mensaje: string };

export function useIntento(puzzle: Puzzle, juego: ReturnType<typeof usePuzzle>, local: boolean): EnvioIntento {
  const { usuario, actualizarMarcador } = useAuth();
  const { mostrar } = useToast();
  const enviado = useRef(false);
  const [envio, setEnvio] = useState<EnvioIntento>({ estado: 'jugando' });
  const terminado = juego.estado === 'resuelto' || juego.estado === 'visto';
  const conCuenta = Boolean(usuario);

  useEffect(() => {
    if (!terminado || enviado.current || local || !conCuenta) return;
    enviado.current = true;
    enviarIntento({
      puzzleId: puzzle.id,
      resuelto: juego.estado === 'resuelto',
      fallos: juego.fallos,
      pistas: juego.pistas,
      segundos: juego.segundos,
    })
      .then((resultado) => {
        setEnvio({ estado: 'guardado', resultado });
        actualizarMarcador({
          rating: resultado.ratingDespues,
          racha: resultado.rachaActual,
        });
        resultado.logrosNuevos.forEach((logro) => mostrar(`Logro conseguido: ${logro.nombre}.`));
      })
      .catch((error: unknown) =>
        setEnvio({
          estado: 'error',
          mensaje: error instanceof Error ? error.message : 'No se ha podido guardar.',
        }),
      );
  }, [terminado, local, conCuenta, puzzle.id, juego.estado, juego.fallos, juego.pistas, juego.segundos, actualizarMarcador, mostrar]);

  if (!terminado) return { estado: 'jugando' };
  if (local) return { estado: 'local' };
  if (!conCuenta) return { estado: 'sinCuenta' };
  return envio.estado === 'jugando' ? { estado: 'enviando' } : envio;
}

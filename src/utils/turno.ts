export type Bando = 'white' | 'black';

export function turnoDe(fen: string): Bando {
  return fen.split(' ')[1] === 'b' ? 'black' : 'white';
}

export function textoTurno(bando: Bando): string {
  return bando === 'black' ? 'Juegan negras' : 'Juegan blancas';
}

export const POSICION_INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export function fenValida(fen: string | null): string | null {
  if (!fen) return null;
  const [colocacion, turno, enroques = '-', alPaso = '-', medio = '0', jugada = '1'] = fen.trim().split(/\s+/);
  const filas = colocacion?.split('/') ?? [];
  const filasBien =
    filas.length === 8 &&
    filas.every((fila) => /^[pnbrqkPNBRQK1-8]+$/.test(fila) && [...fila].reduce((suma, c) => suma + (/\d/.test(c) ? Number(c) : 1), 0) === 8);
  const reyes = (letra: string) => colocacion.split(letra).length - 1;
  if (!filasBien || reyes('K') !== 1 || reyes('k') !== 1 || !/^[wb]$/.test(turno ?? '')) return null;
  if (!/^(-|K?Q?k?q?)$/.test(enroques) || !/^(-|[a-h][36])$/.test(alPaso) || !/^\d+$/.test(medio) || !/^[1-9]\d*$/.test(jugada)) return null;
  return [colocacion, turno, enroques || '-', alPaso, medio, jugada].join(' ');
}

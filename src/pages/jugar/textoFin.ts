import type { FinPartida } from '@/hooks/usePartida';
import type { Bando } from '@/utils/ajedrez';

const MOTIVOS_TABLAS = {
  ahogado: 'Rey ahogado: no hay jugadas legales y no hay jaque.',
  repeticion: 'La misma posición se ha repetido tres veces.',
  material: 'No queda material para dar mate.',
  cincuenta: 'Cincuenta jugadas sin capturas ni movimientos de peón.',
};

export function textoFin(fin: FinPartida, color: Bando): { titulo: string; texto: string; tipo: 'exito' | 'error' | 'info' } {
  if (fin.motivo === 'mate') {
    const gano = fin.ganador === color;
    return {
      titulo: gano ? '¡Jaque mate! Has ganado' : 'Jaque mate. Has perdido',
      texto: gano ? 'Partida perfecta. Prueba con un rival más fuerte.' : 'Repasa la partida con las flechas o deshaz unas jugadas.',
      tipo: gano ? 'exito' : 'error',
    };
  }
  if (fin.motivo === 'abandono') return { titulo: 'Has abandonado', texto: 'La próxima vez seguro que sale mejor.', tipo: 'error' };
  return { titulo: 'Tablas', texto: MOTIVOS_TABLAS[fin.motivo], tipo: 'info' };
}

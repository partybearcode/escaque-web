import type { Square } from 'chess.js';
import type { Bando } from '@/utils/ajedrez';
import type { Calificacion } from '@/utils/revision';
import { InsigniaCalificacion } from './InsigniaCalificacion';
import styles from './MarcaCalificacion.module.css';

interface MarcaCalificacionProps {
  calificacion: Calificacion;
  casilla: Square;
  orientacion: Bando;
}

export function MarcaCalificacion({ calificacion, casilla, orientacion }: MarcaCalificacionProps) {
  const columna = casilla.charCodeAt(0) - 'a'.charCodeAt(0);
  const fila = Number(casilla[1]) - 1;
  const x = orientacion === 'white' ? columna : 7 - columna;
  const y = orientacion === 'white' ? 7 - fila : fila;

  return (
    <span className={styles.casilla} style={{ left: `${x * 12.5}%`, top: `${y * 12.5}%` }}>
      <InsigniaCalificacion calificacion={calificacion} className={styles.marca} />
    </span>
  );
}

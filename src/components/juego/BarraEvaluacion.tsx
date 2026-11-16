import type { Bando } from '@/utils/ajedrez';
import { textoEvaluacion } from '@/utils/material';
import styles from './BarraEvaluacion.module.css';

interface BarraEvaluacionProps {
  puntos: number | null;
  color: Bando;
}

export function BarraEvaluacion({ puntos, color }: BarraEvaluacionProps) {
  const valor = puntos ?? 0;
  const limitado = Math.max(-800, Math.min(800, valor));
  const blancas = Math.round(50 + (limitado / 800) * 45);
  const texto = puntos === null ? 'Calculando' : textoEvaluacion(valor);
  return (
    <div
      className={color === 'black' ? `${styles.barra} ${styles.alReves}` : styles.barra}
      role="meter"
      aria-label="Ventaja según Stockfish"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={blancas}
      aria-valuetext={texto}
    >
      <span className={styles.blancas} style={{ height: `${blancas}%` }} />
      <span className={styles.texto}>{texto}</span>
    </div>
  );
}

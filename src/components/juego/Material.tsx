import type { Move } from 'chess.js';
import type { Bando } from '@/utils/ajedrez';
import { capturasDe, ventaja } from '@/utils/material';
import styles from './Material.module.css';

const SIMBOLOS: Record<string, string> = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' };

interface MaterialProps {
  historial: Move[];
  bando: Bando;
}

export function Material({ historial, bando }: MaterialProps) {
  const capturas = capturasDe(historial, bando);
  const diferencia = ventaja(historial, bando);
  const colorPiezas = bando === 'white' ? styles.negras : styles.blancas;
  const texto = capturas.length ? `Ha capturado ${capturas.length} ${capturas.length === 1 ? 'pieza' : 'piezas'}` : 'Sin capturas';
  return (
    <span className={styles.material} aria-label={diferencia > 0 ? `${texto}, ventaja de ${diferencia}` : texto}>
      <span className={colorPiezas} aria-hidden="true">
        {capturas.map((pieza, indice) => (
          <span key={`${pieza}-${indice}`}>{SIMBOLOS[pieza]}</span>
        ))}
      </span>
      {diferencia > 0 && <span className={styles.ventaja}>+{diferencia}</span>}
    </span>
  );
}

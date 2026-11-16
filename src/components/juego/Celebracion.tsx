import type { CSSProperties } from 'react';
import styles from './Celebracion.module.css';

const COLORES = ['#e3b341', '#4c9b78', '#5bc48e', '#f07a68', '#6fa8dc', '#ede6d3'];
const PIEZAS = Array.from({ length: 24 }, (_, indice) => ({
  angulo: (360 / 24) * indice + (indice % 3) * 7,
  distancia: 120 + (indice % 4) * 40,
  color: COLORES[indice % COLORES.length],
  retraso: (indice % 5) * 0.03,
}));

export function Celebracion() {
  return (
    <div className={styles.capa} aria-hidden="true">
      {PIEZAS.map(({ angulo, distancia, color, retraso }) => (
        <span
          key={angulo}
          className={styles.pieza}
          style={{ '--angulo': `${angulo}deg`, '--distancia': `${distancia}px`, background: color, animationDelay: `${retraso}s` } as CSSProperties}
        />
      ))}
    </div>
  );
}

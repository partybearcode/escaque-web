import type { Move } from 'chess.js';
import { Material } from '@/components/juego/Material';
import { Avatar } from '@/components/ui/Avatar';
import type { Bando } from '@/utils/ajedrez';
import styles from './Jugar.module.css';

interface FilaJugadorProps {
  nombre: string;
  retrato?: string;
  detalle: string;
  bando: Bando;
  historial: Move[];
  pensando?: boolean;
  frase?: { id: number; texto: string } | null;
}

export function FilaJugador({ nombre, retrato, detalle, bando, historial, pensando, frase }: FilaJugadorProps) {
  return (
    <div className={styles.jugador}>
      <span className={pensando ? `${styles.retrato} ${styles.retratoPensando}` : styles.retrato}>
        <Avatar nombre={nombre} imagen={retrato} tamano="mediano" />
      </span>
      <div className={styles.datosJugador}>
        <span className={styles.nombreJugador}>
          {nombre} <span className={styles.detalle}>{detalle}</span>
        </span>
        <Material historial={historial} bando={bando} />
      </div>
      {pensando && (
        <span className={styles.pensando} role="status">
          Pensando
          <span className={styles.puntos} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </span>
      )}
      {frase && (
        <p key={frase.id} className={styles.bocadillo}>
          <span>{frase.texto}</span>
        </p>
      )}
    </div>
  );
}

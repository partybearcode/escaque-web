import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import type { FinPartida } from '@/hooks/usePartida';
import type { Bando } from '@/utils/ajedrez';
import { textoFin } from './textoFin';
import styles from './FinSobreTablero.module.css';

interface FinSobreTableroProps {
  fin: FinPartida;
  color: Bando;
  rival: string;
  alRepetir(): void;
  alCambiar(): void;
  alCerrar(): void;
}

const ICONOS = { exito: 'trophy', error: 'alert', info: 'info' } as const;

export function FinSobreTablero({ fin, color, rival, alRepetir, alCambiar, alCerrar }: FinSobreTableroProps) {
  const { titulo, tipo } = textoFin(fin, color);
  return (
    <div className={styles.capa}>
      <section className={`${styles.tarjeta} ${styles[tipo]}`} aria-label="Final de la partida">
        <button type="button" className={styles.cerrar} onClick={alCerrar} aria-label="Cerrar y ver el tablero">
          <Icon name="close" size={18} />
        </button>
        <span className={styles.icono}>
          <Icon name={ICONOS[tipo]} size={28} />
        </span>
        <h2 className={styles.titulo}>{titulo}</h2>
        <p className={styles.texto}>Contra {rival}</p>
        <div className={styles.botones}>
          <Button icon="refresh" onClick={alRepetir} bloque>
            Revancha
          </Button>
          <Button variant="secundario" icon="user" onClick={alCambiar} bloque>
            Otro rival
          </Button>
        </div>
      </section>
    </div>
  );
}

import { InsigniaCalificacion } from '@/components/juego/InsigniaCalificacion';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import type { FinPartida } from '@/hooks/usePartida';
import type { Bando } from '@/utils/ajedrez';
import { CALIFICACIONES, ORDEN_CALIFICACIONES, type Calificacion } from '@/utils/revision';
import { textoFin } from './textoFin';
import styles from './FinSobreTablero.module.css';

interface FinSobreTableroProps {
  fin: FinPartida;
  color: Bando;
  rival: string;
  resumen: Record<Calificacion, number> | null;
  precision: number | null;
  alRepetir(): void;
  alCambiar(): void;
  alCerrar(): void;
}

const ICONOS = { exito: 'trophy', error: 'alert', info: 'info' } as const;

export function FinSobreTablero({ fin, color, rival, resumen, precision, alRepetir, alCambiar, alCerrar }: FinSobreTableroProps) {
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
        {precision !== null && (
          <p className={styles.precision}>
            <strong>{precision} %</strong> de precisión
          </p>
        )}
        {resumen && (
          <dl className={styles.resumen} aria-label="Revisión de tus jugadas">
            {ORDEN_CALIFICACIONES.map((calificacion) => (
              <div key={calificacion} title={CALIFICACIONES[calificacion].plural}>
                <dt>
                  <InsigniaCalificacion calificacion={calificacion} />
                  <span className="visually-hidden">{CALIFICACIONES[calificacion].plural}</span>
                </dt>
                <dd>{resumen[calificacion]}</dd>
              </div>
            ))}
          </dl>
        )}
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

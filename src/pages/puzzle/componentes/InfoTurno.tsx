import { Icon } from '@/components/ui/Icon';
import { formatoTiempo } from '@/utils/tiempo';
import styles from './InfoTurno.module.css';

interface InfoTurnoProps {
  turno: 'white' | 'black';
  segundos?: number;
  className?: string;
}

export function InfoTurno({ turno, segundos, className }: InfoTurnoProps) {
  return (
    <div className={[styles.info, className].filter(Boolean).join(' ')}>
      <p className={styles.turno}>
        <span className={`${styles.ficha} ${turno === 'black' ? styles.fichaNegra : ''}`} aria-hidden="true" />
        {turno === 'white' ? 'Juegan blancas' : 'Juegan negras'}
      </p>
      {segundos !== undefined && (
        <p className={styles.tiempo}>
          <Icon name="clock" size={16} />
          <span className="visually-hidden">Tiempo</span>
          {formatoTiempo(segundos)}
        </p>
      )}
    </div>
  );
}

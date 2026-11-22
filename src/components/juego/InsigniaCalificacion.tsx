import { Icon } from '@/components/ui/Icon';
import { CALIFICACIONES, type Calificacion } from '@/utils/revision';
import styles from './InsigniaCalificacion.module.css';

interface InsigniaCalificacionProps {
  calificacion: Calificacion;
  className?: string;
}

export function InsigniaCalificacion({ calificacion, className }: InsigniaCalificacionProps) {
  const { simbolo } = CALIFICACIONES[calificacion];
  const clases = [styles.insignia, styles[calificacion], className].filter(Boolean).join(' ');
  return (
    <span className={clases} aria-hidden="true">
      {simbolo ?? <Icon name={calificacion === 'mejor' ? 'star' : 'check'} size={14} />}
    </span>
  );
}

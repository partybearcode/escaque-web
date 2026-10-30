import { Icon } from './Icon';
import styles from './FilterChip.module.css';

interface FilterChipProps {
  texto: string;
  activo: boolean;
  onClick(): void;
}

export function FilterChip({ texto, activo, onClick }: FilterChipProps) {
  return (
    <button type="button" className={`${styles.chip} ${activo ? styles.activo : ''}`} aria-pressed={activo} onClick={onClick}>
      {activo && <Icon name="check" size={16} />}
      {texto}
    </button>
  );
}

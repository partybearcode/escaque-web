import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import styles from './Ajustes.module.css';

interface FilaAccionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icono: IconName;
  texto: string;
  peligro?: boolean;
}

export function FilaAccion({ icono, texto, peligro, ...resto }: FilaAccionProps) {
  return (
    <button type="button" className={peligro ? `${styles.fila} ${styles.peligro}` : styles.fila} {...resto}>
      <Icon name={icono} size={22} />
      <span>{texto}</span>
      <Icon name="chevron" size={20} className={styles.flecha} />
    </button>
  );
}
